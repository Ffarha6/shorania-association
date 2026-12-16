from rest_framework.permissions import SAFE_METHODS, BasePermission

from beneficiaries.permissions import has_perm
from .models import Student, Circle


def is_quran_admin(user):
    return has_perm(user, 'quran')


def is_teacher(user):
    return hasattr(user, 'quran_teacher') and user.quran_teacher.is_active


def my_students(user):
    """الأدمن يشوف الكل، والمحفظ طلبته بس"""
    if is_quran_admin(user):
        return Student.objects.all()
    return Student.objects.filter(circle__teacher__user=user, circle__teacher__is_active=True)


def my_circles(user):
    if is_quran_admin(user):
        return Circle.objects.all()
    return Circle.objects.filter(teacher__user=user, teacher__is_active=True)


class IsStaffOfQuran(BasePermission):
    """أدمن التحفيظ أو محفظ"""
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and (is_quran_admin(user) or is_teacher(user))


class AdminWrites(IsStaffOfQuran):
    """المحفظ يشوف بس، والأدمن يضيف ويعدل"""
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        return request.method in SAFE_METHODS or is_quran_admin(request.user)