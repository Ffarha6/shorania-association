from datetime import timedelta

from django.db import transaction
from django.db.models import Q
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle

from beneficiaries.views import Pages
from .models import Founder, Plan, Member, Payment
from .permissions import CanManageMembership
from .serializers import (FounderSerializer, PlanSerializer, MemberSerializer,
                          ApplySerializer, PaySerializer, PaymentSerializer)


class MemberLimit(UserRateThrottle):
    scope = 'membership'
    rate = '10/hour'


# ══════════ للناس ══════════

class FounderList(generics.ListAPIView):
    serializer_class = FounderSerializer
    permission_classes = [AllowAny]
    queryset = Founder.objects.all()


class PlanList(generics.ListAPIView):
    serializer_class = PlanSerializer
    permission_classes = [AllowAny]
    queryset = Plan.objects.filter(is_active=True)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([MemberLimit])
def apply(request):
    if Member.objects.filter(user=request.user).exists():
        raise ValidationError({'error': 'حسابك له طلب عضوية بالفعل'})
    if Member.objects.filter(phone=request.data.get('phone') or None).exists():
        raise ValidationError({'error': 'الرقم ده متسجل. راجع مسؤول العضويات'})
    form = ApplySerializer(data=request.data)
    form.is_valid(raise_exception=True)
    form.save(user=request.user, status='pending')
    return Response({'message': 'تم استلام طلب العضوية'}, status=201)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    """بيانات العضو والكارت والدفعات"""
    member = get_object_or_404(Member, user=request.user)
    data = MemberSerializer(member, context={'request': request}).data
    data['card_token'] = member.card_token
    data['payments'] = PaymentSerializer(member.payments.all(), many=True).data
    return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([MemberLimit])
def pay(request):
    member = get_object_or_404(Member, user=request.user, status='active')
    if member.payments.filter(status='pending').exists():
        raise ValidationError({'error': 'عندك دفعة لسه في انتظار التأكيد'})
    form = PaySerializer(data=request.data)
    form.is_valid(raise_exception=True)
    form.save(member=member, amount=form.validated_data['plan'].price)
    return Response({'message': 'تم استلام الدفعة، في انتظار التأكيد'}, status=201)


@api_view(['GET'])
@permission_classes([AllowAny])
def verify_card(request, token):
    """الصفحة اللي الـ QR بيفتحها"""
    member = get_object_or_404(Member, card_token=token)
    return Response({'name': member.full_name, 'number': member.number,
                     'valid': member.status == 'active' and member.is_paid,
                     'until': member.next_due})


# ══════════ مسؤول العضويات ══════════

class MemberList(generics.ListCreateAPIView):
    serializer_class = MemberSerializer
    permission_classes = [CanManageMembership]
    pagination_class = Pages

    def get_queryset(self):
        qs = Member.objects.select_related('plan')
        p = self.request.query_params
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('search'):
            qs = qs.filter(Q(full_name__icontains=p['search']) | Q(phone__icontains=p['search']))
        days = p.get('due_within', '')
        if days.isdigit():
            limit = timezone.localdate() + timedelta(days=min(int(days), 365))
            qs = qs.filter(status='active', next_due__lte=limit).order_by('next_due')
        return qs


class MemberDetail(generics.RetrieveUpdateAPIView):
    serializer_class = MemberSerializer
    permission_classes = [CanManageMembership]
    queryset = Member.objects.all()


class PaymentList(generics.ListAPIView):
    serializer_class = PaymentSerializer
    permission_classes = [CanManageMembership]
    pagination_class = Pages

    def get_queryset(self):
        qs = Payment.objects.select_related('member')
        status = self.request.query_params.get('status')
        return qs.filter(status=status) if status else qs


@api_view(['POST'])
@permission_classes([CanManageMembership])
@transaction.atomic
def cash(request, pk):
    """تسجيل دفع كاش"""
    member = get_object_or_404(Member.objects.select_for_update(), pk=pk, status='active')
    plan_id = str(request.data.get('plan') or member.plan_id)
    if not plan_id.isdigit():
        raise ValidationError({'plan': 'غير صحيح'})
    plan = get_object_or_404(Plan, pk=plan_id)
    payment = Payment.objects.create(member=member, plan=plan, amount=plan.price)
    payment.confirm(request.user)
    return Response(PaymentSerializer(payment).data, status=201)


@api_view(['POST'])
@permission_classes([CanManageMembership])
@transaction.atomic
def review(request, pk):
    payment = get_object_or_404(Payment.objects.select_for_update(), pk=pk, status='pending')
    action = request.data.get('action')
    reason = (request.data.get('reason') or '').strip()
    if action == 'confirm':
        payment.confirm(request.user)
    elif action == 'reject' and reason:
        payment.status, payment.reject_reason = 'rejected', reason
        payment.reviewed_by = request.user
        payment.save()
    else:
        raise ValidationError({'error': 'ابعت confirm، أو reject ومعاه السبب'})
    return Response(PaymentSerializer(payment).data)


@api_view(['GET'])
@permission_classes([CanManageMembership])
def receipt(request, pk):
    payment = get_object_or_404(Payment, pk=pk)
    if not payment.receipt:
        raise Http404
    return FileResponse(payment.receipt.open('rb'))