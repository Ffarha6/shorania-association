import datetime

from django.conf import settings
from django.db import models
from django.utils import timezone


class Vehicle(models.Model):
    name = models.CharField('اسم العربية', max_length=100)
    plate = models.CharField('رقم اللوحة', max_length=20, blank=True)
    is_active = models.BooleanField('شغالة', default=True)

    class Meta:
        verbose_name = 'عربية'
        verbose_name_plural = 'العربيات'

    def __str__(self):
        return self.name

    @property
    def current_location(self):
        last = self.locations.first()
        return last.place if last else ''


class VehicleLocation(models.Model):
    """سجل مكان العربية، وآخر واحد هو المكان الحالي"""
    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='locations')
    place = models.CharField('المكان', max_length=200)
    by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True,
                           related_name='+')
    at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-at', '-id']


class Driver(models.Model):
    name = models.CharField('الاسم', max_length=150)
    phone = models.CharField('الموبايل', max_length=15, blank=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                null=True, blank=True, related_name='driver',
                                verbose_name='حساب الدخول')
    is_active = models.BooleanField('نشط', default=True)

    class Meta:
        verbose_name = 'سواق'
        verbose_name_plural = 'السواقين'

    def __str__(self):
        return self.name


class TransportRequest(models.Model):
    STATUS = [('new', 'جديد'), ('scheduled', 'اتحدد له ميعاد'), ('done', 'تم'),
              ('rejected', 'مرفوض'), ('cancelled', 'ملغي')]
    SOURCE = [('web', 'الموقع'), ('phone', 'تليفون')]

    deceased_name = models.CharField('اسم المتوفى', max_length=150)
    place = models.CharField('المكان', max_length=250)
    needed_on = models.DateField('التاريخ')
    requester_name = models.CharField('اسم المتصل', max_length=150)
    requester_phone = models.CharField('موبايل للتواصل', max_length=15)
    notes = models.TextField('ملاحظات', blank=True)
    source = models.CharField('جه منين', max_length=5, choices=SOURCE, default='web')
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='new')
    reason = models.CharField('سبب الرفض أو الإلغاء', max_length=255, blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                   null=True, blank=True, related_name='+')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['needed_on', 'created_at']
        verbose_name = 'طلب نقل'
        verbose_name_plural = 'طلبات النقل'


class Trip(models.Model):
    STATUS = [('scheduled', 'متحددة'), ('on_trip', 'في الطريق'), ('done', 'خلصت'),
              ('cancelled', 'ملغية')]
    ACTIVE = ['scheduled', 'on_trip']

    request = models.OneToOneField(TransportRequest, on_delete=models.PROTECT,
                                   related_name='trip', verbose_name='الطلب')
    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, verbose_name='العربية')
    driver = models.ForeignKey(Driver, on_delete=models.PROTECT, verbose_name='السواق')
    depart_at = models.DateTimeField('وقت التحرك')
    duration_hours = models.PositiveSmallIntegerField('المدة بالساعات', default=9)
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='scheduled')
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['depart_at']
        verbose_name = 'رحلة'
        verbose_name_plural = 'الرحلات'

    @property
    def ends_at(self):
        return self.depart_at + datetime.timedelta(hours=self.duration_hours)

    def clashes(self):
        """رحلات تانية شغالة على نفس العربية أو السواق في نفس الوقت"""
        others = Trip.objects.filter(status__in=self.ACTIVE).exclude(pk=self.pk).filter(
            models.Q(vehicle=self.vehicle) | models.Q(driver=self.driver))
        return [t for t in others if t.depart_at < self.ends_at and t.ends_at > self.depart_at]