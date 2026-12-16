from django.conf import settings
from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import models

from accounts.models import Village

national_id_validator = RegexValidator(r'^[23][0-9]{13}$', 'الرقم القومي لازم 14 رقم صحيح')


class VillageOfficer(models.Model):
    """مسؤول نجع: تحديث بيانات و/أو تسليم"""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name='officer_roles', verbose_name='المستخدم')
    village = models.ForeignKey(Village, on_delete=models.CASCADE,
                                related_name='officers', verbose_name='النجع')
    can_update_data = models.BooleanField('تحديث البيانات', default=True)
    can_deliver = models.BooleanField('التسليم والصرف', default=True)

    class Meta:
        unique_together = ('user', 'village')
        verbose_name = 'مسؤول نجع'
        verbose_name_plural = 'مسؤولين النجوع'

    def __str__(self):
        return f'{self.user} - {self.village}'


class Beneficiary(models.Model):
    HOUSEHOLD = [('individual', 'فرد'), ('family', 'أسرة')]
    STATUS = [('active', 'مستحق'), ('inactive', 'غير مستحق'), ('deceased', 'متوفى')]
    SOURCE = [('import', 'ملف Excel'), ('website', 'الموقع'), ('admin', 'الإدارة')]

    full_name = models.CharField('الاسم بالكامل', max_length=150)
    national_id = models.CharField('الرقم القومي', max_length=14, unique=True,
                                   null=True, blank=True, validators=[national_id_validator])
    national_id_partial = models.CharField('الرقم القومي (جزئي)', max_length=14, blank=True)
    phone = models.CharField('الموبايل', max_length=15, blank=True)
    village = models.ForeignKey(Village, on_delete=models.PROTECT,
                                related_name='beneficiaries', verbose_name='النجع')
    address = models.TextField('العنوان', blank=True)
    household_type = models.CharField('فرد/أسرة', max_length=10, choices=HOUSEHOLD, blank=True)
    members_count = models.PositiveSmallIntegerField('عدد الأفراد', null=True, blank=True)
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='active')
    status_reason = models.CharField('سبب الحالة', max_length=255, blank=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                null=True, blank=True, related_name='beneficiary')
    source = models.CharField('المصدر', max_length=10, choices=SOURCE, default='admin')
    needs_update = models.BooleanField('محتاج تحديث', default=False, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['village', 'full_name']
        verbose_name = 'مستحق'
        verbose_name_plural = 'المستحقين'

    @property
    def missing_fields(self):
        required = {'national_id': 'الرقم القومي', 'phone': 'الموبايل',
                    'household_type': 'فرد/أسرة', 'members_count': 'عدد الأفراد'}
        return [label for field, label in required.items() if not getattr(self, field)]

    def save(self, *args, **kwargs):
        self.national_id = self.national_id or None
        if self.household_type == 'individual':
            self.members_count = 1
        self.needs_update = bool(self.missing_fields)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.full_name} - {self.village}'


class AidRequest(models.Model):
    TYPES = [('medical', 'علاج أو عملية'), ('medication', 'علاج شهري'), ('marriage', 'تجهيز زواج'),
             ('emergency', 'مساعدة طارئة'), ('food', 'شنطة رمضان ولحمة الأضحى'), ('other', 'أخرى')]
    STATUS = [('new', 'جديد'), ('reviewing', 'تحت المراجعة'), ('need_info', 'محتاج استكمال'),
              ('approved', 'مقبول'), ('rejected', 'مرفوض'), ('done', 'تم التنفيذ')]
    OPEN = ['new', 'reviewing', 'need_info']

    beneficiary = models.ForeignKey(Beneficiary, on_delete=models.PROTECT,
                                    related_name='requests', verbose_name='المستحق')
    submitted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                     null=True, related_name='aid_requests')
    aid_type = models.CharField('نوع المساعدة', max_length=12, choices=TYPES)
    description = models.TextField('وصف الحالة')
    submitted_data = models.JSONField('البيانات المكتوبة في الطلب', default=dict, blank=True)
    document = models.FileField('مستند', upload_to='private/requests/', blank=True,
                                validators=[FileExtensionValidator(['pdf', 'jpg', 'jpeg', 'png'])])
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='new')
    decision_note = models.TextField('سبب القرار', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'طلب مساعدة'
        verbose_name_plural = 'طلبات المساعدة'


class RequestLog(models.Model):
    request = models.ForeignKey(AidRequest, on_delete=models.CASCADE, related_name='logs')
    from_status = models.CharField(max_length=10)
    to_status = models.CharField(max_length=10)
    note = models.TextField(blank=True)
    by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    at = models.DateTimeField(auto_now_add=True)


class DataUpdateRequest(models.Model):
    STATUS = [('pending', 'في الانتظار'), ('approved', 'مقبول'), ('rejected', 'مرفوض')]

    beneficiary = models.ForeignKey(Beneficiary, on_delete=models.CASCADE, related_name='update_requests')
    data = models.JSONField('البيانات الجديدة')
    submitted_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                     null=True, related_name='+')
    status = models.CharField(max_length=10, choices=STATUS, default='pending')
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='+')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'طلب تحديث بيانات'
        verbose_name_plural = 'طلبات تحديث البيانات'


class ChangeLog(models.Model):
    beneficiary = models.ForeignKey(Beneficiary, on_delete=models.CASCADE, related_name='changes')
    old_data = models.JSONField()
    new_data = models.JSONField()
    by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    at = models.DateTimeField(auto_now_add=True)