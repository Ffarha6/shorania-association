from django.db import transaction
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle

from .models import Teacher, Student, Attendance, Progress, Competition, CompetitionResult
from .permissions import (is_quran_admin, my_students, my_circles, IsStaffOfQuran, AdminWrites)
from .serializers import (TeacherSerializer, CircleSerializer, StudentSerializer,
                          BulkStudentsSerializer, ProgressSerializer, CompetitionSerializer,
                          ResultSerializer, four_part_name)


class CodeThrottle(UserRateThrottle):
    scope = 'quran_code'
    rate = '10/hour'


def student_report(student):
    counts = dict(student.attendance.values_list('status').annotate(n=Count('id')).order_by())
    return {
        'id': student.id,
        'full_name': student.full_name,
        'circle': str(student.circle) if student.circle else None,
        'schedule': student.circle.schedule if student.circle else '',
        'attendance': counts,
        'last_attendance': list(student.attendance.values('date', 'status')[:30]),
        'progress': ProgressSerializer(student.progress.all()[:30], many=True).data,
        'competitions': list(student.results.values(
            'competition__name', 'competition__date', 'score', 'rank')),
    }


# ══════════ الإدارة ══════════

class TeacherList(generics.ListCreateAPIView):
    serializer_class = TeacherSerializer
    permission_classes = [AdminWrites]

    def get_queryset(self):
        if is_quran_admin(self.request.user):
            return Teacher.objects.all()
        return Teacher.objects.filter(user=self.request.user)


class CircleList(generics.ListCreateAPIView):
    serializer_class = CircleSerializer
    permission_classes = [AdminWrites]

    def get_queryset(self):
        return my_circles(self.request.user).select_related('teacher')


class StudentList(generics.ListCreateAPIView):
    serializer_class = StudentSerializer
    permission_classes = [AdminWrites]

    def get_queryset(self):
        qs = my_students(self.request.user)
        p = self.request.query_params
        if p.get('circle', '').isdigit():
            qs = qs.filter(circle_id=p['circle'])
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('search'):
            qs = qs.filter(full_name__icontains=p['search'])
        return qs


class StudentDetail(generics.RetrieveUpdateAPIView):
    serializer_class = StudentSerializer
    permission_classes = [AdminWrites]

    def get_queryset(self):
        return my_students(self.request.user)


@api_view(['POST'])
@permission_classes([AdminWrites])
@transaction.atomic
def bulk_students(request):
    form = BulkStudentsSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    circle = form.validated_data['circle']
    added, skipped = 0, []
    for raw in form.validated_data['names']:
        name = ' '.join(raw.split())
        if len(name.split()) < 4 or Student.objects.filter(full_name=name).exists():
            skipped.append(name)
            continue
        Student.objects.create(full_name=name, circle=circle)
        added += 1
    return Response({'added': added, 'skipped': skipped}, status=201)


# ══════════ المحفظ ══════════

@api_view(['GET', 'POST'])
@permission_classes([IsStaffOfQuran])
@transaction.atomic
def attendance(request):
    source = request.data if request.method == 'POST' else request.query_params
    circle_id = str(source.get('circle', ''))
    if not circle_id.isdigit():
        raise ValidationError({'circle': 'مطلوب'})
    circle = get_object_or_404(my_circles(request.user), pk=circle_id)

    day = timezone.localdate()
    if source.get('date'):
        try:
            day = parse_date(str(source['date']))
        except ValueError:
            day = None
        if not day or day > timezone.localdate():
            raise ValidationError({'date': 'تاريخ غير صحيح'})

    if request.method == 'POST':
        records = request.data.get('records')
        if not isinstance(records, list):
            raise ValidationError({'records': 'مطلوبة'})
        students = {s.id: s for s in circle.students.filter(status='active')}
        for row in records:
            if not isinstance(row, dict) or row.get('student') not in students \
                    or row.get('status') not in dict(Attendance.STATUS):
                raise ValidationError({'records': 'فيه طالب أو حالة غلط'})
            Attendance.objects.update_or_create(
                student=students[row['student']], date=day,
                defaults={'status': row['status'], 'recorded_by': request.user})

    marked = dict(Attendance.objects.filter(student__circle=circle, date=day)
                  .values_list('student_id', 'status'))
    return Response([{'student': s.id, 'name': s.full_name, 'status': marked.get(s.id)}
                     for s in circle.students.filter(status='active')])


class ProgressList(generics.ListCreateAPIView):
    serializer_class = ProgressSerializer
    permission_classes = [IsStaffOfQuran]

    def get_queryset(self):
        qs = Progress.objects.filter(student__in=my_students(self.request.user))
        student = self.request.query_params.get('student', '')
        return qs.filter(student_id=student) if student.isdigit() else qs[:100]

    def perform_create(self, serializer):
        student = serializer.validated_data['student']
        if not my_students(self.request.user).filter(pk=student.pk).exists():
            raise ValidationError({'student': 'الطالب مش في حلقتك'})
        serializer.save(recorded_by=self.request.user)


@api_view(['GET'])
@permission_classes([IsStaffOfQuran])
def report(request, pk):
    return Response(student_report(get_object_or_404(my_students(request.user), pk=pk)))


# ══════════ المسابقات ══════════

class CompetitionList(generics.ListCreateAPIView):
    serializer_class = CompetitionSerializer
    permission_classes = [AdminWrites]
    queryset = Competition.objects.all()


@api_view(['GET', 'POST'])
@permission_classes([AdminWrites])
def results(request, pk):
    competition = get_object_or_404(Competition, pk=pk)
    if request.method == 'POST':
        form = ResultSerializer(data=request.data)
        form.is_valid(raise_exception=True)
        data = dict(form.validated_data)
        CompetitionResult.objects.update_or_create(
            competition=competition, student=data.pop('student'), defaults=data)
    rows = competition.results.select_related('student')
    if not is_quran_admin(request.user):
        rows = rows.filter(student__in=my_students(request.user))
    return Response(ResultSerializer(rows, many=True).data)


# ══════════ الطالب وولي الأمر ══════════

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([CodeThrottle])
def register_student(request):
    name = four_part_name(str(request.data.get('full_name', '')))
    if Student.objects.filter(registered_by=request.user, full_name=name).exists():
        raise ValidationError({'full_name': 'الاسم ده متسجل قبل كده'})
    student = Student.objects.create(full_name=name, status='pending',
                                     registered_by=request.user)
    student.followers.add(request.user)
    return Response({'message': 'تم التسجيل، في انتظار توزيعك على حلقة', 'id': student.id},
                    status=201)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([CodeThrottle])
def follow(request):
    code = str(request.data.get('code', '')).strip().upper()
    student = Student.objects.filter(follow_code=code).first()
    if not student:
        raise ValidationError({'code': 'الكود غير صحيح'})
    student.followers.add(request.user)
    return Response({'message': 'تم ربط الطالب بحسابك'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def followed(request):
    students = request.user.followed_students.select_related('circle__teacher')
    return Response([student_report(s) for s in students])