from django.contrib import admin

from .models import VillageOfficer, Beneficiary, AidRequest, DataUpdateRequest


@admin.register(VillageOfficer)
class VillageOfficerAdmin(admin.ModelAdmin):
    list_display = ['user', 'village', 'can_update_data', 'can_deliver']
    list_filter = ['village']


@admin.register(Beneficiary)
class BeneficiaryAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'village', 'phone', 'household_type', 'members_count',
                    'status', 'needs_update']
    list_filter = ['village', 'status', 'needs_update']
    search_fields = ['full_name', 'phone', 'national_id', 'national_id_partial']


@admin.register(AidRequest)
class AidRequestAdmin(admin.ModelAdmin):
    list_display = ['id', 'beneficiary', 'aid_type', 'status', 'created_at']
    list_filter = ['status', 'aid_type']
    readonly_fields = ['status', 'decision_note', 'submitted_data']


@admin.register(DataUpdateRequest)
class DataUpdateRequestAdmin(admin.ModelAdmin):
    list_display = ['beneficiary', 'status', 'created_at']
    readonly_fields = ['status', 'data']