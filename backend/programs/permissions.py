from django.db.models import Q
from rest_framework.permissions import BasePermission

from beneficiaries.permissions import has_perm
from .models import Program, Enrollment


def managed_programs(user):
    if has_perm(user, 'programs'):
        return Program.objects.all()
    return Program.objects.filter(admins=user)


def deliverable(user):
    """الاستحقاقات اللي المستخدم يقدر يسجل صرفها"""
    rule = (
        Q(program__in=managed_programs(user)) |
        Q(vendor__users=user, vendor__is_active=True) |
        Q(program__kind='seasonal',
          beneficiary__village__officers__user=user,
          beneficiary__village__officers__can_deliver=True)
    )
    ids = Enrollment.objects.filter(rule).values('id')
    return Enrollment.objects.filter(id__in=ids)


class IsProgramAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and managed_programs(request.user).exists()