from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAdminUser, BasePermission
from rest_framework.response import Response

from .models import User
from .serializers import (
    UserAdminListSerializer,
    UserAdminDetailSerializer,
    AdminUserListSerializer,
    AdminUserDetailSerializer,
    AdminRolePermissionsSerializer,
    PromoteToAdminSerializer,
    ADMIN_PERMISSION_MODULES,
)


class AdminUserPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100


class IsSuperUser(BasePermission):
    """للسوبر أدمن فقط"""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_superuser)


class CanManageMembers(BasePermission):
    """السوبر أدمن، أو أدمن معاه صلاحية الأعضاء"""
    def has_permission(self, request, view):
        user = request.user
        if not (user and user.is_authenticated and user.is_staff):
            return False
        return user.is_superuser or 'members' in (user.admin_permissions or [])


def is_protected(request, target):
    """حسابات المشرفين محدش يعدلها غير السوبر أدمن"""
    return (target.is_staff or target.is_superuser) and not request.user.is_superuser


def error(message, status=400):
    return Response({'error': message}, status=status)


# ══════════ المستخدمين ══════════

@api_view(['GET'])
@permission_classes([CanManageMembers])
def admin_user_stats(request):
    qs = User.objects.all()
    today = timezone.now()
    return Response({
        'total_customers': qs.count(),
        'active_customers': qs.filter(is_active=True).count(),
        'staff_count': qs.filter(is_staff=True).count(),
        'new_this_month': qs.filter(
            date_joined__year=today.year, date_joined__month=today.month
        ).count(),
    })


@api_view(['GET'])
@permission_classes([CanManageMembers])
def admin_users_list(request):
    users = User.objects.all()

    search = request.GET.get('search')
    if search:
        users = users.filter(
            Q(username__icontains=search) |
            Q(email__icontains=search) |
            Q(phone__icontains=search) |
            Q(first_name__icontains=search) |
            Q(last_name__icontains=search)
        )

    village = request.GET.get('village')
    if village and village.isdigit():
        users = users.filter(village_id=village)

    status_filter = request.GET.get('status')
    if status_filter == 'active':
        users = users.filter(is_active=True)
    elif status_filter == 'inactive':
        users = users.filter(is_active=False)

    role_filter = request.GET.get('role')
    if role_filter == 'admin':
        users = users.filter(is_staff=True)
    elif role_filter == 'customer':
        users = users.filter(is_staff=False)

    ordering = request.GET.get('ordering', '-date_joined')
    allowed = ['date_joined', '-date_joined', 'username', '-username']
    users = users.order_by(ordering if ordering in allowed else '-date_joined')

    paginator = AdminUserPagination()
    page = paginator.paginate_queryset(users, request)
    return paginator.get_paginated_response(UserAdminListSerializer(page, many=True).data)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([CanManageMembers])
def admin_user_detail(request, user_id):
    user = get_object_or_404(User, id=user_id)

    if request.method == 'GET':
        return Response(UserAdminDetailSerializer(user).data)

    if is_protected(request, user):
        return error('تعديل حسابات المشرفين للسوبر أدمن فقط', 403)

    if request.method == 'PATCH':
        if user == request.user and request.data.get('is_active') is not None:
            return error('لا يمكنك تغيير حالة حسابك')
        serializer = UserAdminDetailSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    if user == request.user:
        return error('لا يمكنك حذف حسابك الخاص')
    if user.is_superuser:
        return error('لا يمكن حذف السوبر أدمن')
    user.delete()
    return Response(status=204)


@api_view(['PATCH'])
@permission_classes([CanManageMembers])
def admin_toggle_user_status(request, user_id):
    user = get_object_or_404(User, id=user_id)
    if user == request.user:
        return error('لا يمكنك إيقاف حسابك الخاص')
    if is_protected(request, user):
        return error('تعديل حسابات المشرفين للسوبر أدمن فقط', 403)
    user.is_active = not user.is_active
    user.save(update_fields=['is_active'])
    return Response({'id': user.id, 'is_active': user.is_active})


@api_view(['PATCH'])
@permission_classes([IsSuperUser])
def admin_toggle_staff(request, user_id):
    user = get_object_or_404(User, id=user_id)
    if user == request.user or user.is_superuser:
        return error('لا يمكن تعديل صلاحيات هذا الحساب')
    user.is_staff = not user.is_staff
    if not user.is_staff:
        user.admin_role = None
        user.admin_permissions = []
    user.save(update_fields=['is_staff', 'admin_role', 'admin_permissions'])
    return Response({'id': user.id, 'is_staff': user.is_staff})


# ══════════ المشرفين ══════════

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_permission_modules(request):
    return Response([{'key': k, 'label': v} for k, v in ADMIN_PERMISSION_MODULES])


@api_view(['GET'])
@permission_classes([IsSuperUser])
def admin_admins_stats(request):
    staff = User.objects.filter(is_staff=True)
    today = timezone.now()

    role_counts = {'super_admin': User.objects.filter(is_superuser=True).count()}
    for key, _label in User.ADMIN_ROLE_CHOICES:
        role_counts[key] = staff.filter(admin_role=key, is_superuser=False).count()

    return Response({
        'total_admins': staff.count(),
        'active_admins': staff.filter(is_active=True).count(),
        'inactive_admins': staff.filter(is_active=False).count(),
        'new_this_month': staff.filter(
            date_joined__year=today.year, date_joined__month=today.month
        ).count(),
        'role_counts': role_counts, 'roles': dict(User.ADMIN_ROLE_CHOICES),
    })


@api_view(['GET'])
@permission_classes([IsSuperUser])
def admin_admins_list(request):
    users = User.objects.filter(is_staff=True)

    search = request.GET.get('search')
    if search:
        users = users.filter(
            Q(username__icontains=search) | Q(email__icontains=search) |
            Q(first_name__icontains=search) | Q(last_name__icontains=search)
        )

    role_filter = request.GET.get('role')
    if role_filter == 'super_admin':
        users = users.filter(is_superuser=True)
    elif role_filter:
        users = users.filter(admin_role=role_filter, is_superuser=False)

    status_filter = request.GET.get('status')
    if status_filter == 'active':
        users = users.filter(is_active=True)
    elif status_filter == 'inactive':
        users = users.filter(is_active=False)

    users = users.order_by('-is_superuser', '-date_joined')

    paginator = AdminUserPagination()
    page = paginator.paginate_queryset(users, request)
    return paginator.get_paginated_response(AdminUserListSerializer(page, many=True).data)


@api_view(['GET'])
@permission_classes([IsSuperUser])
def admin_admin_detail(request, user_id):
    user = get_object_or_404(User, id=user_id, is_staff=True)
    return Response(AdminUserDetailSerializer(user).data)


@api_view(['PATCH'])
@permission_classes([IsSuperUser])
def admin_update_admin_permissions(request, user_id):
    user = get_object_or_404(User, id=user_id, is_staff=True)
    if user.is_superuser:
        return error('لا يمكن تعديل صلاحيات السوبر أدمن')
    serializer = AdminRolePermissionsSerializer(user, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(AdminUserDetailSerializer(user).data)


@api_view(['POST'])
@permission_classes([IsSuperUser])
def admin_promote_user(request, user_id):
    user = get_object_or_404(User, id=user_id)
    serializer = PromoteToAdminSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user.is_staff = True
    user.admin_role = serializer.validated_data['admin_role']
    user.admin_permissions = serializer.validated_data.get('admin_permissions', [])
    user.save(update_fields=['is_staff', 'admin_role', 'admin_permissions'])
    return Response(AdminUserDetailSerializer(user).data, status=201)


@api_view(['DELETE'])
@permission_classes([IsSuperUser])
def admin_demote_admin(request, user_id):
    user = get_object_or_404(User, id=user_id, is_staff=True)
    if user.is_superuser or user == request.user:
        return error('لا يمكن إلغاء صلاحيات هذا الحساب')
    user.is_staff = False
    user.admin_role = None
    user.admin_permissions = []
    user.save(update_fields=['is_staff', 'admin_role', 'admin_permissions'])
    return Response(status=204)