from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response

from accounts.models import Village
from beneficiaries.permissions import has_perm

from .models import Application, Lesson
from .serializers import ApplicationSerializer


class CanManageVolunteers(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and has_perm(request.user, 'volunteers')


def error(message, code=400):
    return Response({'error': message}, status=code)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def me(request):
    app = Application.objects.filter(user=request.user).first()
    if request.method == 'POST':
        if app:
            return error('إنت قدمت قبل كده')
        s = ApplicationSerializer(data=request.data)
        if not s.is_valid():
            return error(str(next(iter(s.errors.values()))[0]))
        app = s.save(user=request.user)
    lessons = []
    if app and app.status == 'accepted':
        done = set(app.lessons_done.values_list('id', flat=True))
        lessons = [{'id': x.id, 'title': x.title, 'content': x.content, 'done': x.id in done}
                   for x in Lesson.objects.all()]
    return Response({
        'application': ApplicationSerializer(app).data if app else None,
        'lessons': lessons,
        'areas': Application.AREAS,
        'villages': list(Village.objects.values('id', 'name')),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def complete_lesson(request, pk):
    app = get_object_or_404(Application, user=request.user, status='accepted')
    get_object_or_404(Lesson, pk=pk).completed_by.add(app)
    return Response({'ok': True})


@api_view(['GET'])
@permission_classes([CanManageVolunteers])
def applications(request):
    qs = Application.objects.select_related('user', 'village')
    return Response(ApplicationSerializer(qs, many=True).data)


@api_view(['POST'])
@permission_classes([CanManageVolunteers])
def decide(request, pk):
    app = get_object_or_404(Application, pk=pk)
    status = request.data.get('status')
    if status not in ('accepted', 'rejected'):
        return error('حالة غير صحيحة')
    app.status = status
    app.note = str(request.data.get('note', ''))[:300]
    app.save(update_fields=['status', 'note'])
    return Response(ApplicationSerializer(app).data)
