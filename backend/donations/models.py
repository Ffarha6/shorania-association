import secrets

from django.conf import settings
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from programs.models import Program

IMAGES = ['jpg', 'jpeg', 'png', 'webp']


def new_tracking_code():
    return secrets.token_hex(5).upper()


class Campaign(models.Model):
    """الجهة اللي بيتبرع ليها: برنامج أو حالة"""
    title = models.CharField('العنوان', max_length=150)
    description = models.TextField('التفاصيل', blank=True)
    program = models.ForeignKey(Program, on_delete=models.PROTECT, null=True, blank=True,
                                related_name='campaigns', verbose_name='البرنامج')
    goal = models.DecimalField('المبلغ المستهدف', max_digits=12, decimal_places=2,
                               null=True, blank=True)
    image = models.FileField('الصورة', upload_to='public/campaigns/', blank=True,
                             validators=[FileExtensionValidator(IMAGES)])
    is_open = models.BooleanField('مفتوحة', default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'حملة تبرع'
        verbose_name_plural = 'حملات التبرع'

    def __str__(self):
        return self.title


class Channel(models.Model):
    """حسابات الجمعية اللي بيتحول عليها"""
    METHODS = [('wallet', 'محفظة إلكترونية'), ('instapay', 'إنستاباي'), ('bank', 'تحويل بنكي')]

    method = models.CharField('الطريقة', max_length=10, choices=METHODS)
    title = models.CharField('الاسم', max_length=100)
    account = models.CharField('الرقم أو العنوان', max_length=100)
    holder = models.CharField('باسم', max_length=150)
    is_active = models.BooleanField('نشط', default=True)

    class Meta:
        verbose_name = 'وسيلة تحويل'
        verbose_name_plural = 'وسائل التحويل'

    def __str__(self):
        return f'{self.title} ({self.get_method_display()})'


class Donation(models.Model):
    STATUS = [('pending', 'في انتظار التأكيد'), ('confirmed', 'مؤكد'), ('rejected', 'مرفوض')]

    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT,
                                 related_name='donations', verbose_name='الحملة')
    channel = models.ForeignKey(Channel, on_delete=models.PROTECT, verbose_name='وسيلة التحويل')
    amount = models.DecimalField('المبلغ', max_digits=12, decimal_places=2,
                                 validators=[MinValueValidator(1)])
    donor = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                              null=True, blank=True, related_name='donations')
    donor_name = models.CharField('اسم المتبرع', max_length=150, blank=True)
    donor_phone = models.CharField('الموبايل', max_length=15, blank=True)
    hide_name = models.BooleanField('إخفاء الاسم', default=False)
    reference = models.CharField('رقم العملية', max_length=60, blank=True)
    receipt = models.FileField('الإيصال', upload_to='private/receipts/', blank=True,
                               validators=[FileExtensionValidator(IMAGES + ['pdf'])])
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='pending')
    reject_reason = models.CharField('سبب الرفض', max_length=255, blank=True)
    tracking_code = models.CharField('كود المتابعة', max_length=10, unique=True,
                                     default=new_tracking_code, editable=False)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, blank=True, related_name='+')
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [models.UniqueConstraint(
            fields=['channel', 'reference'],
            condition=~Q(reference='') & ~Q(status='rejected'),
            name='unique_transfer_reference')]
        verbose_name = 'تبرع'
        verbose_name_plural = 'التبرعات'

    @property
    def public_name(self):
        return 'فاعل خير' if self.hide_name or not self.donor_name else self.donor_name