import re

from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password

from .models import User

PHONE_REGEX = r'^\+?1?\d{9,15}$'


def check_password_strength(value):
    try:
        validate_password(value)
    except Exception as e:
        raise serializers.ValidationError(str(e))
    return value


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'password', 'password_confirm']

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("هذا البريد الإلكتروني مسجل بالفعل")
        return value

    def validate_phone(self, value):
        if value and User.objects.filter(phone=value).exists():
            raise serializers.ValidationError("رقم الهاتف مسجل بالفعل")
        return value

    def validate_password(self, value):
        return check_password_strength(value)

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("كلمتا المرور غير متطابقتين")
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            phone=validated_data.get('phone'),
            password=validated_data['password']
        )


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()  # إيميل أو موبايل
    password = serializers.CharField()

    def validate(self, data):
        error = "بيانات الدخول غير صحيحة"
        identifier = data['identifier'].strip()

        if '@' in identifier:
            user = User.objects.filter(email__iexact=identifier).first()
        else:
            user = User.objects.filter(phone=identifier).first()

        if not user or not user.check_password(data['password']):
            raise serializers.ValidationError(error)

        if not user.is_active:
            raise serializers.ValidationError("هذا الحساب غير نشط")

        if not user.email_verified:
            raise serializers.ValidationError("برجاء تفعيل بريدك الإلكتروني أولاً")

        data['user'] = user
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'email', 'phone',
            'address', 'gender', 'village', 'date_of_birth',
            'email_verified', 'date_joined'
        ]
        read_only_fields = ['id', 'email', 'email_verified', 'date_joined']


class UpdateProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'phone', 'address', 'first_name', 'last_name',
            'date_of_birth', 'gender', 'village'
        ]

    def validate_phone(self, value):
        if not value:
            return None
        if not re.match(PHONE_REGEX, value):
            raise serializers.ValidationError("رقم الهاتف غير صحيح")
        users = User.objects.filter(phone=value)
        if self.instance:
            users = users.exclude(id=self.instance.id)
        if users.exists():
            raise serializers.ValidationError("رقم الهاتف مسجل بالفعل")
        return value


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        return check_password_strength(value)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError("كلمتا المرور غير متطابقتين")
        return data


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True)

    def validate_new_password(self, value):
        return check_password_strength(value)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError("كلمتا المرور غير متطابقتين")
        return data


class VerifyEmailSerializer(serializers.Serializer):
    registration_id = serializers.IntegerField()
    code = serializers.CharField(max_length=10)


# ══════════ إدارة المستخدمين ══════════

class UserAdminListSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'full_name', 'email', 'phone', 'village',
            'is_active', 'is_staff', 'is_superuser', 'email_verified',
            'date_joined',
        ]

    def get_full_name(self, obj):
        return obj.get_full_name()


class UserAdminDetailSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name', 'full_name',
            'email', 'phone', 'address', 'gender', 'village',
            'date_of_birth', 'email_verified', 'is_active', 'is_staff',
            'is_superuser', 'date_joined',
        ]
        read_only_fields = [
            'id', 'email', 'date_joined', 'is_staff',
            'is_superuser', 'email_verified'
        ]

    def get_full_name(self, obj):
        return obj.get_full_name()


# ══════════ إدارة المشرفين (أدوار وصلاحيات) ══════════

ADMIN_PERMISSION_MODULES = [
    ('beneficiaries', 'المستحقين'),
    ('aid_requests', 'طلبات المساعدة'),
    ('programs', 'البرامج'),
    ('members', 'الأعضاء والاشتراكات'),
    ('donations', 'التبرعات'),
    ('quran', 'تحفيظ القرآن'),
    ('transport', 'نقل الموتى'),
    ('content', 'الأخبار والمحتوى'),
    ('reports', 'التقارير'),
    ('settings', 'الإعدادات'),
]

ADMIN_ROLE_LABELS = dict(User.ADMIN_ROLE_CHOICES)


def validate_permission_keys(value):
    valid_keys = [m[0] for m in ADMIN_PERMISSION_MODULES]
    for perm in value:
        if perm not in valid_keys:
            raise serializers.ValidationError(f'صلاحية غير معروفة: {perm}')
    return value


class AdminUserListSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    role_display = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'full_name', 'email', 'phone',
            'is_active', 'is_staff', 'is_superuser',
            'admin_role', 'role_display', 'last_login', 'date_joined',
        ]

    def get_full_name(self, obj):
        return obj.get_full_name()

    def get_role_display(self, obj):
        if obj.is_superuser:
            return 'سوبر أدمن'
        return ADMIN_ROLE_LABELS.get(obj.admin_role, 'أدمن')


class AdminUserDetailSerializer(AdminUserListSerializer):
    class Meta(AdminUserListSerializer.Meta):
        fields = AdminUserListSerializer.Meta.fields + [
            'first_name', 'last_name', 'admin_permissions'
        ]
        read_only_fields = ['id', 'email', 'is_superuser', 'date_joined', 'last_login']


class AdminRolePermissionsSerializer(serializers.ModelSerializer):
    """تعديل دور وصلاحيات أدمن موجود — للسوبر أدمن فقط"""
    class Meta:
        model = User
        fields = ['admin_role', 'admin_permissions']

    def validate_admin_permissions(self, value):
        return validate_permission_keys(value)


class PromoteToAdminSerializer(serializers.Serializer):
    """تعيين مستخدم عادي كأدمن جديد — للسوبر أدمن فقط"""
    admin_role = serializers.ChoiceField(choices=User.ADMIN_ROLE_CHOICES)
    admin_permissions = serializers.ListField(
        child=serializers.CharField(), required=False, default=list
    )

    def validate_admin_permissions(self, value):
        return validate_permission_keys(value)