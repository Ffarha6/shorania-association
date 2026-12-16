from django.contrib import admin

from .models import Campaign, Channel, Donation


@admin.register(Campaign)
class CampaignAdmin(admin.ModelAdmin):
    list_display = ['title', 'program', 'goal', 'is_open']


@admin.register(Channel)
class ChannelAdmin(admin.ModelAdmin):
    list_display = ['title', 'method', 'account', 'holder', 'is_active']


@admin.register(Donation)
class DonationAdmin(admin.ModelAdmin):
    list_display = ['campaign', 'amount', 'channel', 'donor_name', 'status', 'created_at']
    list_filter = ['status', 'campaign', 'channel']
    search_fields = ['reference', 'tracking_code', 'donor_name', 'donor_phone']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False