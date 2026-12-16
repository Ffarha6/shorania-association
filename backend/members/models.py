import calendar
import secrets

from django.conf import settings
from django.core.validators import FileExtensionValidator, RegexValidator
from django.db import models
from django.utils import timezone

from accounts.models import Village
from beneficiaries.models import national_id_validator
from donations.models import Channel

IMAGES = ['jpg', 'jpeg', 'png', 'webp']
phone_validator = RegexValidator(r'^01[0125][0-9]{8}$', 'رقم الموبايل غير صحيح')


def add_months(day, months):
    index = day.month - 1 + months
    year, month = day.year + index // 12, index % 12 + 1
    return day.replace(year=year, month=month,
                       day=min(day.day, calendar.monthrange(year, month)[1]))


def new_card_token():
    return secrets.token_urlsafe(12)


class Founder(models.Model):
    name = models.CharField('الاسم', max_length=150)
    role = models.CharField('الدور', max_length=150)
    since_year = models.PositiveSmallIntegerField('عضو من سنة', null=True, blank=True)
    bio = models.TextField('نبذة', blank=True)
    photo = models.FileField('الصورة', upload_to='public/founders/', blank=True,
                             validators=[FileExtensionValidator(IMAGES)])
    order = models.PositiveSmallIntegerField('الترتيب', default=0)

    class Meta:
        ordering = ['order', 'name']
        verbose_name = 'عضو مؤسس'
        verbose_name_plural = 'الأعضاء المؤسسين'

    def __str__(self):
        return self.name


class Plan(models.Model):
    name = models.CharField('اسم الاشتراك', max_length=50, unique=True)
    months = models.PositiveSmallIntegerField('المدة بالشهور')
    price = models.DecimalField('القيمة', max_digits=8, decimal_places=2)
    is_active = models.BooleanField('متاح', default=True)

    class Meta:
        verbose_name = 'نوع اشتراك'
        verbose_name_plural = 'أنواع الاشتراك'

    def __str__(self):
        return self.name


class Member(models.Model):
    STATUS = [('pending', 'في انتظار الموافقة'), ('active', 'عضو'),
              ('rejected', 'مرفوض'), ('stopped', 'موقوف')]

    full_name = models.CharField('الاسم', max_length=150)
    phone = models.CharField('الموبايل', max_length=11, blank=True, validators=[phone_validator])
    national_id = models.CharField('الرقم القومي', max_length=14, unique=True, null=True,
                                   blank=True, validators=[national_id_validator])
    village = models.ForeignKey(Village, on_delete=models.PROTECT, null=True, blank=True,
                                related_name='charity_members', verbose_name='النجع')
    photo = models.FileField('الصورة', upload_to='private/members/', blank=True,
                             validators=[FileExtensionValidator(IMAGES)])
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                null=True, blank=True, related_name='membership',
                                verbose_name='الحساب')
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, verbose_name='الاشتراك')
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='active')
    next_due = models.DateField('موعد الدفع الجاي', null=True, blank=True)
    card_token = models.CharField(max_length=24, unique=True,
                                  default=new_card_token, editable=False)
    joined_at = models.DateTimeField('تاريخ التسجيل', auto_now_add=True)

    class Meta:
        ordering = ['full_name']
        verbose_name = 'عضو'
        verbose_name_plural = 'الأعضاء'

    @property
    def number(self):
        return f'{self.pk:06d}'

    @property
    def is_paid(self):
        return bool(self.next_due and self.next_due >= timezone.localdate())

    def save(self, *args, **kwargs):
        self.national_id = self.national_id or None
        super().save(*args, **kwargs)

    def __str__(self):
        return self.full_name


class Payment(models.Model):
    STATUS = [('pending', 'في انتظار التأكيد'), ('confirmed', 'مؤكد'), ('rejected', 'مرفوض')]

    member = models.ForeignKey(Member, on_delete=models.PROTECT,
                               related_name='payments', verbose_name='العضو')
    plan = models.ForeignKey(Plan, on_delete=models.PROTECT, verbose_name='الاشتراك')
    amount = models.DecimalField('المبلغ', max_digits=8, decimal_places=2)
    channel = models.ForeignKey(Channel, on_delete=models.PROTECT, null=True, blank=True,
                                verbose_name='وسيلة التحويل (فاضي = كاش)')
    reference = models.CharField('رقم العملية', max_length=60, blank=True)
    receipt = models.FileField('الإيصال', upload_to='private/membership/', blank=True,
                               validators=[FileExtensionValidator(IMAGES + ['pdf'])])
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='pending')
    reject_reason = models.CharField('سبب الرفض', max_length=255, blank=True)
    covers_until = models.DateField('يغطي حتى', null=True, blank=True)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='+')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'دفعة اشتراك'
        verbose_name_plural = 'دفعات الاشتراك'

    def confirm(self, by):
        """لو متأخر، المدة الجديدة بتبدأ من النهاردة"""
        today = timezone.localdate()
        member = self.member
        start = member.next_due if member.next_due and member.next_due > today else today
        member.next_due = add_months(start, self.plan.months)
        member.plan = self.plan
        member.save(update_fields=['next_due', 'plan'])
        self.status, self.reviewed_by, self.covers_until = 'confirmed', by, member.next_due
        self.save()


class Reminder(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='reminders')
    due_date = models.DateField()
    sent_on = models.DateField()

    class Meta:
        unique_together = ('member', 'due_date', 'sent_on')