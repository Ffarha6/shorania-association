from django.contrib import admin

from .models import Program, Cycle, Vendor, Enrollment, Disbursement


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = ['name', 'kind', 'is_active']
    filter_horizontal = ['admins']


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ['name', 'kind', 'phone', 'is_active']
    filter_horizontal = ['users']


@admin.register(Cycle)
class CycleAdmin(admin.ModelAdmin):
    list_display = ['name', 'program', 'starts_on', 'is_open']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['beneficiary', 'program', 'vendor', 'card_code', 'is_active']
    list_filter = ['program', 'is_active', 'beneficiary__village']
    search_fields = ['beneficiary__full_name', 'card_code']
    autocomplete_fields = ['beneficiary']


@admin.register(Disbursement)
class DisbursementAdmin(admin.ModelAdmin):
    list_display = ['enrollment', 'period', 'vendor', 'recorded_by', 'created_at', 'cancelled']
    list_filter = ['cancelled', 'vendor']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False