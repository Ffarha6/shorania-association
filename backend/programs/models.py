import secrets

from django.conf import settings
from django.db import models
from django.db.models import Q

from beneficiaries.models import Beneficiary


def new_card_code():
    return secrets.token_hex(4).upper()


class Program(models.Model):
    KINDS = [('seasonal', 'موسمي'), ('monthly', 'شهري'), ('once', 'مرة واحدة')]

    name = models.CharField('اسم البرنامج', max_length=100, unique=True)
    kind = models.CharField('النوع', max_length=10, choices=KINDS)
    admins = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True,
                                    related_name='managed_programs', verbose_name='الأدمنز')
    is_active = models.BooleanField('نشط', default=True)

    class Meta:
        verbose_name = 'برنامج'
        verbose_name_plural = 'البرامج'

    def __str__(self):
        return self.name


class Cycle(models.Model):
    """دورة موسمية، زي رمضان 1448"""
    program = models.ForeignKey(Program, on_delete=models.PROTECT,
                                related_name='cycles', verbose_name='البرنامج')
    name = models.CharField('اسم الدورة', max_length=100)
    starts_on = models.DateField('تاريخ البداية')
    package_value = models.DecimalField('قيمة الشنطة', max_digits=8, decimal_places=2,
                                        null=True, blank=True)
    is_open = models.BooleanField('مفتوحة', default=True)

    class Meta:
        unique_together = ('program', 'name')
        ordering = ['-starts_on']
        verbose_name = 'دورة'
        verbose_name_plural = 'الدورات'

    def __str__(self):
        return f'{self.program} - {self.name}'


class Vendor(models.Model):
    KINDS = [('pharmacy', 'صيدلية'), ('supermarket', 'سوبر ماركت'), ('other', 'أخرى')]

    name = models.CharField('اسم الجهة', max_length=120)
    kind = models.CharField('النوع', max_length=12, choices=KINDS)
    phone = models.CharField('الموبايل', max_length=15, blank=True)
    users = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True,
                                   related_name='vendors', verbose_name='حسابات الدخول')
    is_active = models.BooleanField('نشطة', default=True)

    class Meta:
        verbose_name = 'جهة متعاونة'
        verbose_name_plural = 'الجهات المتعاونة'

    def __str__(self):
        return self.name


class Enrollment(models.Model):
    """استحقاق شخص لبرنامج"""
    beneficiary = models.ForeignKey(Beneficiary, on_delete=models.PROTECT,
                                    related_name='enrollments', verbose_name='المستحق')
    program = models.ForeignKey(Program, on_delete=models.PROTECT,
                                related_name='enrollments', verbose_name='البرنامج')
    vendor = models.ForeignKey(Vendor, on_delete=models.PROTECT, null=True, blank=True,
                               related_name='enrollments', verbose_name='جهة الصرف')
    details = models.TextField('المطلوب صرفه', blank=True)
    amount = models.DecimalField('المبلغ', max_digits=10, decimal_places=2, null=True, blank=True)
    card_code = models.CharField('كود الكارت', max_length=8, unique=True,
                                 default=new_card_code, editable=False)
    is_active = models.BooleanField('ساري', default=True)
    stop_reason = models.CharField('سبب الإيقاف', max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('beneficiary', 'program')
        ordering = ['beneficiary__village', 'beneficiary__full_name']
        verbose_name = 'استحقاق'
        verbose_name_plural = 'الاستحقاقات'

    def __str__(self):
        return f'{self.beneficiary} - {self.program}'


class CycleMember(models.Model):
    """قايمة الدورة، وبتفضل محفوظة حتى لو الاستحقاق اتغير"""
    cycle = models.ForeignKey(Cycle, on_delete=models.CASCADE, related_name='members')
    enrollment = models.ForeignKey(Enrollment, on_delete=models.PROTECT, related_name='cycles')

    class Meta:
        unique_together = ('cycle', 'enrollment')


class Disbursement(models.Model):
    enrollment = models.ForeignKey(Enrollment, on_delete=models.PROTECT,
                                   related_name='disbursements', verbose_name='الاستحقاق')
    cycle = models.ForeignKey(Cycle, on_delete=models.PROTECT, null=True, blank=True)
    vendor = models.ForeignKey(Vendor, on_delete=models.PROTECT, null=True, blank=True)
    period = models.CharField('الفترة', max_length=20)
    amount = models.DecimalField('المبلغ', max_digits=10, decimal_places=2, null=True, blank=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, related_name='+')
    created_at = models.DateTimeField('وقت الصرف', auto_now_add=True)
    cancelled = models.BooleanField('ملغي', default=False)
    cancel_reason = models.CharField(max_length=255, blank=True)
    cancelled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                     null=True, blank=True, related_name='+')

    class Meta:
        ordering = ['-created_at']
        constraints = [models.UniqueConstraint(fields=['enrollment', 'period'],
                                               condition=Q(cancelled=False),
                                               name='one_delivery_per_period')]
        verbose_name = 'عملية صرف'
        verbose_name_plural = 'عمليات الصرف'