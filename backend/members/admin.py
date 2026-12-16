from django.contrib import admin

from .models import Founder, Plan, Member, Payment


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'phone', 'plan', 'status', 'next_due']
    list_filter = ['status', 'plan']
    search_fields = ['full_name', 'phone', 'national_id']


@admin.register(Founder)
class FounderAdmin(admin.ModelAdmin):
    list_display = ['name', 'role', 'since_year', 'order']


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['member', 'amount', 'plan', 'status', 'covers_until', 'created_at']
    list_filter = ['status']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.register(Plan)