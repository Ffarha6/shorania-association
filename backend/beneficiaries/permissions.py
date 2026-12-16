from rest_framework.permissions import BasePermission

from accounts.models import Village


def has_perm(user, key):
    return user.is_superuser or (user.is_staff and key in (user.admin_permissions or []))


def allowed_villages(user):
    """النجوع اللي المستخدم يقدر يشوف ويعدل بياناتها"""
    if has_perm(user, 'beneficiaries'):
        return Village.objects.all()
    return Village.objects.filter(officers__user=user, officers__can_update_data=True)


class CanManageData(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and allowed_villages(request.user).exists()


class CanReviewRequests(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and has_perm(request.user, 'aid_requests')