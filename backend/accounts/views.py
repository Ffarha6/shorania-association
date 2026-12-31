import secrets
from datetime import timedelta

import requests
from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.password_validation import validate_password
from django.core.validators import RegexValidator, validate_email
from django.shortcuts import redirect
from django.utils.html import escape
from django.utils.timezone import now
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import User, PendingRegistration
from .serializers import UserSerializer, UpdateProfileSerializer

ORG_NAME = 'جمعية أبناء الشورانية'
MAX_ATTEMPTS = 5

phone_regex = RegexValidator(
    regex=r'^\+?1?\d{9,15}$',
    message="رقم الهاتف غير صحيح"
)


def send_code_email(to, subject, name, text, code, validity):
    response = requests.post(
        "https://api.resend.com/emails",
        headers={
            "Authorization": f"Bearer {settings.RESEND_API_KEY}",
            "Content-Type": "application/json",
        },
        json={
            "from": settings.DEFAULT_FROM_EMAIL,
            "to": [to],
            "subject": f"{subject} - {ORG_NAME}",
            "html": f'''<div dir="rtl" style="font-family: Arial; text-align: center;">
                <h2>مرحباً {escape(name)}</h2>
                <p>{text}</p>
                <h1 style="letter-spacing: 8px; color: #2F6B3A;">{code}</h1>
                <p>الكود صالح لمدة {validity}.</p>
            </div>''',
        },
        timeout=10,
    )
    response.raise_for_status()


def auth_response(user, message, status=200):
    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        'token': token.key,
        'user_id': user.id,
        'username': user.username,
        'email': user.email,
        'phone': user.phone,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'message': message,
    }, status=status)


def error(message, status=400):
    return Response({'error': message}, status=status)


# ══════════ التسجيل ══════════

@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def register(request):
    username = (request.data.get('username') or '').strip()
    email = (request.data.get('email') or '').strip().lower()
    phone = (request.data.get('phone') or request.data.get('phone_number') or '').strip() or None
    password = request.data.get('password')

    if not all([username, email, password]):
        return error('جميع الحقول مطلوبة')

    try:
        validate_email(email)
        if phone:
            phone_regex(phone)
        validate_password(password)
    except Exception as e:
        return error(str(e))

    if User.objects.filter(email__iexact=email).exists():
        return error('هذا البريد الإلكتروني مسجل بالفعل')
    if phone and User.objects.filter(phone=phone).exists():
        return error('رقم الهاتف مسجل بالفعل')

    first_name = request.data.get('first_name') or request.data.get('firstName', '')
    last_name = request.data.get('last_name') or request.data.get('lastName', '')

    unique_username = username
    counter = 1
    while (User.objects.filter(username=unique_username).exists()
           or PendingRegistration.objects.exclude(email=email).filter(username=unique_username).exists()):
        unique_username = f"{username}_{counter}"
        counter += 1

    code = secrets.token_hex(3).upper()
    pending, _ = PendingRegistration.objects.update_or_create(
        email=email,
        defaults={
            'username': unique_username,
            'first_name': first_name,
            'last_name': last_name,
            'phone': phone,
            'password_hash': make_password(password),
            'verification_code': code,
            'verification_code_created_at': now(),
            'attempts': 0,
        }
    )

    try:
        send_code_email(email, 'تفعيل حسابك', first_name or username,
                        'كود تفعيل حسابك هو:', code, 'ساعة واحدة')
    except Exception as e:
        print(f"Verification email error: {e}")
        pending.delete()
        return error('تعذر إرسال كود التفعيل. حاول مرة أخرى لاحقًا.', 503)

    return Response({
        'registration_id': pending.id,
        'email': pending.email,
        'message': 'تم إرسال كود التفعيل إلى بريدك الإلكتروني'
    }, status=201)


@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def verify_email(request):
    registration_id = request.data.get('registration_id')
    code = (request.data.get('code') or '').strip().upper()

    if not registration_id or not code:
        return error('registration_id و code مطلوبين')

    pending = PendingRegistration.objects.filter(id=registration_id).first()
    if not pending:
        return error('طلب التسجيل غير موجود أو انتهت صلاحيته')

    if now() - pending.verification_code_created_at > timedelta(hours=1):
        pending.delete()
        return error('انتهت صلاحية كود التفعيل. يرجى التسجيل مرة أخرى')

    if pending.verification_code != code:
        pending.attempts += 1
        if pending.attempts >= MAX_ATTEMPTS:
            pending.delete()
            return error('محاولات كتير غلط. سجل مرة أخرى')
        pending.save(update_fields=['attempts'])
        return error('كود التفعيل غير صحيح')

    if User.objects.filter(email__iexact=pending.email).exists():
        pending.delete()
        return error('هذا البريد الإلكتروني مسجل بالفعل')
    if pending.phone and User.objects.filter(phone=pending.phone).exists():
        pending.delete()
        return error('رقم الهاتف مسجل بالفعل')

    unique_username = pending.username
    counter = 1
    while User.objects.filter(username=unique_username).exists():
        unique_username = f"{pending.username}_{counter}"
        counter += 1

    user = User(
        username=unique_username,
        email=pending.email,
        phone=pending.phone,
        first_name=pending.first_name,
        last_name=pending.last_name,
        email_verified=True,
    )
    user.password = pending.password_hash
    user.save()
    pending.delete()

    return auth_response(user, 'تم تفعيل الحساب وتسجيل الدخول بنجاح', 201)


# ══════════ الدخول والخروج ══════════

@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def login(request):
    identifier = (request.data.get('identifier') or request.data.get('email') or '').strip()
    password = request.data.get('password')

    if not identifier or not password:
        return error('الإيميل أو الموبايل وكلمة المرور مطلوبين')

    if '@' in identifier:
        user = User.objects.filter(email__iexact=identifier).first()
    else:
        user = User.objects.filter(phone=identifier).first()

    if not user or not user.check_password(password):
        return error('بيانات الدخول غير صحيحة')
    if not user.is_active:
        return error('هذا الحساب غير نشط', 403)
    if not user.email_verified:
        return error('برجاء تفعيل بريدك الإلكتروني أولاً', 403)

    user.last_login = now()
    user.save(update_fields=['last_login'])

    return auth_response(user, 'تم تسجيل الدخول بنجاح')


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    Token.objects.filter(user=request.user).delete()
    return Response({'message': 'تم تسجيل الخروج بنجاح'})


# ══════════ الملف الشخصي ══════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user(request):
    data = UserSerializer(request.user).data
    data['is_staff'] = request.user.is_staff
    data['is_superuser'] = request.user.is_superuser
    data['admin_permissions'] = request.user.admin_permissions or []
    return Response(data)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    serializer = UpdateProfileSerializer(request.user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    data = UserSerializer(request.user).data
    data['message'] = 'تم تحديث الملف الشخصي بنجاح'
    return Response(data)


# ══════════ كلمة المرور ══════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')

    if not old_password or not new_password:
        return error('كلمة المرور القديمة والجديدة مطلوبين')
    if not request.user.check_password(old_password):
        return error('كلمة المرور القديمة غير صحيحة')

    try:
        validate_password(new_password, request.user)
    except Exception as e:
        return error(str(e))

    request.user.set_password(new_password)
    request.user.save()

    Token.objects.filter(user=request.user).delete()
    new_token = Token.objects.create(user=request.user)

    return Response({'message': 'تم تغيير كلمة المرور بنجاح', 'new_token': new_token.key})


@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def forgot_password(request):
    email = (request.data.get('email') or '').strip().lower()
    if not email:
        return error('البريد الإلكتروني مطلوب')

    # نفس الرد في الحالتين عشان ما نكشفش الإيميل مسجل ولا لأ
    done = Response({
        'message': 'إذا كان البريد الإلكتروني مسجلاً، سيتم إرسال كود التحقق',
        'email': email,
    })

    user = User.objects.filter(email__iexact=email).first()
    if not user:
        return done

    code = f"{secrets.randbelow(1000000):06d}"
    user.reset_token = code
    user.reset_token_created_at = now()
    user.reset_attempts = 0
    user.save(update_fields=['reset_token', 'reset_token_created_at', 'reset_attempts'])

    try:
        send_code_email(email, 'إعادة تعيين كلمة المرور', user.first_name or user.username,
                        'كود التحقق الخاص بك هو:', code, '10 دقائق')
    except Exception as e:
        print(f"Password reset email error: {e}")

    return done


def clear_reset_code(user):
    user.reset_token = ''
    user.reset_token_created_at = None
    user.save(update_fields=['reset_token', 'reset_token_created_at'])


def check_reset_code(email, code):
    """بترجع (user, None) لو الكود صح، أو (None, رسالة الخطأ)"""
    invalid = 'الكود غير صحيح أو منتهي الصلاحية'
    user = User.objects.filter(email__iexact=email).first()

    if not user or not user.reset_token or not user.reset_token_created_at:
        return None, invalid

    if now() - user.reset_token_created_at > timedelta(minutes=10):
        clear_reset_code(user)
        return None, invalid

    if user.reset_token != code:
        user.reset_attempts += 1
        user.save(update_fields=['reset_attempts'])
        if user.reset_attempts >= MAX_ATTEMPTS:
            clear_reset_code(user)
        return None, invalid

    return user, None


@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def verify_reset_code(request):
    email = (request.data.get('email') or '').strip().lower()
    code = (request.data.get('code') or '').strip()

    if not email or not code:
        return error('البريد الإلكتروني والكود مطلوبين')

    user, message = check_reset_code(email, code)
    if not user:
        return error(message)

    return Response({'message': 'تم التحقق من الكود بنجاح', 'verified': True})


@api_view(['POST'])
@throttle_classes([AnonRateThrottle])
def reset_password(request):
    email = (request.data.get('email') or '').strip().lower()
    code = (request.data.get('code') or '').strip()
    new_password = request.data.get('password')

    if not email or not code or not new_password:
        return error('البريد الإلكتروني والكود وكلمة المرور الجديدة مطلوبين')

    user, message = check_reset_code(email, code)
    if not user:
        return error(message)

    try:
        validate_password(new_password, user)
    except Exception as e:
        return error(str(e))

    user.set_password(new_password)
    user.save(update_fields=['password'])
    clear_reset_code(user)
    Token.objects.filter(user=user).delete()

    return Response({'message': 'تم تغيير كلمة المرور بنجاح. يمكنك تسجيل الدخول الآن.'})


# ══════════ جوجل (هنظبطه مع adapters.py) ══════════

class OAuthRedirectView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = request.user
        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')

        if not user.is_authenticated:
            return redirect(f"{frontend_url}/oauth/callback?error=auth_failed")

        token, _ = Token.objects.get_or_create(user=user)

        if not user.email_verified:
            user.email_verified = True
            user.save()

        return redirect(f"{frontend_url}/oauth/callback?token={token.key}&user_id={user.id}")