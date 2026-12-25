from django.contrib import admin

from .models import Vehicle, Driver, TransportRequest, Trip, VehicleLocation


@admin.register(TransportRequest)
class TransportRequestAdmin(admin.ModelAdmin):
    list_display = ['deceased_name', 'place', 'needed_on', 'status', 'source']
    list_filter = ['status', 'source']


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ['request', 'driver', 'vehicle', 'depart_at', 'status']
    list_filter = ['status', 'driver']


admin.site.register([Vehicle, Driver, VehicleLocation])