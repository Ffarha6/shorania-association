from rest_framework.permissions import BasePermission

from beneficiaries.permissions import has_perm


class CanManageTransport(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and has_perm(request.user, 'transport')


class IsDriver(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and hasattr(user, 'driver') and user.driver.is_active