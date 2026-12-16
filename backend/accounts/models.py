from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _


class Village(models.Model):
    name = models.CharField('اسم النجع', max_length=100, unique=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'نجع'
        verbose_name_plural = 'النجوع'

    def __str__(self):
        return self.name


class User(AbstractUser):
    """
    Custom User Model - جمعية أبناء الشورانية
    """

    GENDER_CHOICES = [
        ('male', 'ذكر'),
        ('female', 'أنثى'),
    ]

    email = models.EmailField(_('email address'), unique=True)

    # Reset password fields
    reset_token = models.CharField(max_length=100, blank=True, null=True)
    reset_token_created_at = models.DateTimeField(blank=True, null=True)
    reset_attempts = models.PositiveSmallIntegerField(default=0)

    # Basic Info
    phone = models.CharField(_('phone number'), max_length=15, unique=True, blank=True, null=True)
    address = models.TextField(_('address'), blank=True, null=True)
    date_of_birth = models.DateField(_('date of birth'), null=True, blank=True)

    gender = models.CharField(
        _('gender'),
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        null=True
    )
    village = models.ForeignKey(
        Village,
        on_delete=models.PROTECT,
        blank=True,
        null=True,
        related_name='users',
        verbose_name='النجع'
    )

    ADMIN_ROLE_CHOICES = [
        ('program', 'أدمن برنامج'),
        ('membership', 'مسؤول العضويات'),
        ('donations', 'مسؤول التبرعات'),
        ('content', 'مسؤول المحتوى'),
    ]

    admin_role = models.CharField(
        _('admin role'),
        max_length=20,
        choices=ADMIN_ROLE_CHOICES,
        blank=True,
        null=True
    )
    admin_permissions = models.JSONField(
        _('admin permissions'),
        default=list,
        blank=True
    )

    # Verification
    email_verified = models.BooleanField(_('email verified'), default=False)
    verification_code = models.CharField(max_length=6, blank=True, null=True)
    verification_code_created_at = models.DateTimeField(blank=True, null=True)

    # Timestamps
    updated_at = models.DateTimeField(_('updated at'), auto_now=True)

    class Meta:
        ordering = ['-date_joined']
        verbose_name = _('user')
        verbose_name_plural = _('users')

    def save(self, *args, **kwargs):
        self.email = (self.email or '').strip().lower()
        self.phone = self.phone or None  # عشان الموبايل الفاضي ميتحسبش تكرار
        super().save(*args, **kwargs)

    def __str__(self):
        return self.email or self.username

    def get_full_name(self):
        if self.first_name and self.last_name:
            return f"{self.first_name} {self.last_name}"
        return self.username

    def has_complete_profile(self):
        return bool(self.phone and self.address)


class PendingRegistration(models.Model):
    """
    بيانات تسجيل مؤقتة.
    لا يتم إنشاء User فعلي إلا بعد تأكيد البريد الإلكتروني.
    """

    username = models.CharField(max_length=150)
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)

    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15, blank=True, null=True)

    # نخزن Password Hash فقط وليس كلمة المرور الأصلية
    password_hash = models.CharField(max_length=128)

    verification_code = models.CharField(max_length=6)
    verification_code_created_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.email