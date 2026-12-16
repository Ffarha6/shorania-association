from rest_framework.permissions import BasePermission

from beneficiaries.permissions import has_perm


class CanManageMembership(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and has_perm(request.user, 'members')