from django.conf import settings
from django.db import models


class Application(models.Model):
    STATUS = [('pending', 'قيد المراجعة'), ('accepted', 'مقبول'), ('rejected', 'غير مقبول')]
    AREAS = ['التجهيز والتعبئة', 'التوزيع الميداني', 'القوافل الطبية',
             'التدريس والتحفيظ', 'التصوير والمحتوى', 'البحث الاجتماعي']

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='volunteer')
    village = models.ForeignKey('accounts.Village', on_delete=models.PROTECT)
    age = models.PositiveSmallIntegerField()
    area = models.CharField(max_length=40, choices=[(a, a) for a in AREAS])
    skills = models.TextField()
    availability = models.CharField(max_length=200, blank=True)
    status = models.CharField(max_length=10, choices=STATUS, default='pending')
    note = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class Lesson(models.Model):
    title = models.CharField('العنوان', max_length=150)
    content = models.TextField('المحتوى')
    order = models.PositiveSmallIntegerField('الترتيب', default=0)
    completed_by = models.ManyToManyField(Application, blank=True, related_name='lessons_done')

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.title
