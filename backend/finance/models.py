from decimal import Decimal

from django.conf import settings
from django.core.validators import FileExtensionValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from donations.models import Campaign


class Category(models.Model):
    name = models.CharField('البند', max_length=100, unique=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'بند مصروفات'
        verbose_name_plural = 'بنود المصروفات'

    def __str__(self):
        return self.name


class Entry(models.Model):
    """الحقول المشتركة. مفيش مسح، الغلط بيتلغي ويفضل متسجل"""
    amount = models.DecimalField('المبلغ', max_digits=12, decimal_places=2,
                                 validators=[MinValueValidator(Decimal('0.01'))])
    date = models.DateField('التاريخ', default=timezone.localdate)
    description = models.CharField('التفاصيل', max_length=255)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                   null=True, related_name='+')
    created_at = models.DateTimeField(auto_now_add=True)
    cancelled = models.BooleanField('ملغي', default=False)
    cancel_reason = models.CharField(max_length=255, blank=True)
    cancelled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                     null=True, blank=True, related_name='+')

    class Meta:
        abstract = True
        ordering = ['-date', '-id']


class Expense(Entry):
    category = models.ForeignKey(Category, on_delete=models.PROTECT,
                                 related_name='expenses', verbose_name='البند')
    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT, null=True, blank=True,
                                 related_name='expenses', verbose_name='من تبرعات')
    receipt = models.FileField('الفاتورة', upload_to='private/expenses/', blank=True,
                               validators=[FileExtensionValidator(['jpg', 'jpeg', 'png', 'pdf'])])

    class Meta(Entry.Meta):
        verbose_name = 'مصروف'
        verbose_name_plural = 'المصروفات'


class OtherIncome(Entry):
    """فلوس دخلت من بره المنصة، زي تبرع كاش في المقر"""
    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT, null=True, blank=True,
                                 related_name='cash_incomes', verbose_name='مخصص لـ')

    class Meta(Entry.Meta):
        verbose_name = 'إيراد كاش'
        verbose_name_plural = 'إيرادات كاش'
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        
        