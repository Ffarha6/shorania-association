import secrets

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone


def new_follow_code():
    return secrets.token_hex(4).upper()


class Teacher(models.Model):
    name = models.CharField('اسم المحفظ', max_length=150)
    phone = models.CharField('الموبايل', max_length=15, blank=True)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                null=True, blank=True, related_name='quran_teacher',
                                verbose_name='حساب الدخول')
    is_active = models.BooleanField('نشط', default=True)

    class Meta:
        verbose_name = 'محفظ'
        verbose_name_plural = 'المحفظين'

    def __str__(self):
        return self.name


class Circle(models.Model):
    name = models.CharField('اسم الحلقة', max_length=100)
    teacher = models.ForeignKey(Teacher, on_delete=models.PROTECT,
                                related_name='circles', verbose_name='المحفظ')
    schedule = models.CharField('المواعيد', max_length=200, blank=True)
    is_active = models.BooleanField('نشطة', default=True)

    class Meta:
        verbose_name = 'حلقة'
        verbose_name_plural = 'الحلقات'

    def __str__(self):
        return f'{self.name} - {self.teacher}'


class Student(models.Model):
    STATUS = [('pending', 'في الانتظار'), ('active', 'منتظم'), ('stopped', 'متوقف')]

    full_name = models.CharField('الاسم رباعي', max_length=150)
    circle = models.ForeignKey(Circle, on_delete=models.PROTECT, null=True, blank=True,
                               related_name='students', verbose_name='الحلقة')
    status = models.CharField('الحالة', max_length=10, choices=STATUS, default='active')
    registered_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                      null=True, blank=True, related_name='+')
    followers = models.ManyToManyField(settings.AUTH_USER_MODEL, blank=True,
                                       related_name='followed_students',
                                       verbose_name='المتابعين')
    follow_code = models.CharField('كود المتابعة', max_length=8, unique=True,
                                   default=new_follow_code, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['full_name']
        verbose_name = 'طالب'
        verbose_name_plural = 'الطلاب'

    def __str__(self):
        return self.full_name


class Attendance(models.Model):
    STATUS = [('present', 'حاضر'), ('absent', 'غايب'), ('excused', 'بعذر')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='attendance')
    date = models.DateField('التاريخ', default=timezone.localdate)
    status = models.CharField('الحالة', max_length=10, choices=STATUS)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, related_name='+')

    class Meta:
        unique_together = ('student', 'date')
        ordering = ['-date']
        verbose_name = 'حضور'
        verbose_name_plural = 'الحضور'


class Progress(models.Model):
    KINDS = [('new', 'حفظ جديد'), ('review', 'مراجعة')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='progress')
    date = models.DateField('التاريخ', default=timezone.localdate)
    kind = models.CharField('النوع', max_length=6, choices=KINDS)
    portion = models.CharField('المقدار', max_length=200)
    grade = models.PositiveSmallIntegerField(
        'التقييم من 10', validators=[MinValueValidator(0), MaxValueValidator(10)])
    note = models.TextField('ملاحظات', blank=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
                                    null=True, related_name='+')

    class Meta:
        ordering = ['-date', '-id']
        verbose_name = 'تقييم'
        verbose_name_plural = 'التقييمات'


class Competition(models.Model):
    name = models.CharField('اسم المسابقة', max_length=150)
    date = models.DateField('التاريخ')
    description = models.TextField('التفاصيل', blank=True)

    class Meta:
        ordering = ['-date']
        verbose_name = 'مسابقة'
        verbose_name_plural = 'المسابقات'

    def __str__(self):
        return self.name


class CompetitionResult(models.Model):
    competition = models.ForeignKey(Competition, on_delete=models.CASCADE, related_name='results')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='results')
    score = models.DecimalField('الدرجة', max_digits=5, decimal_places=2)
    rank = models.PositiveSmallIntegerField('المركز', null=True, blank=True)

    class Meta:
        unique_together = ('competition', 'student')
        ordering = ['rank', '-score']
        verbose_name = 'نتيجة'
        verbose_name_plural = 'النتائج'