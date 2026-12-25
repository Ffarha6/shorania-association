import datetime

from django.utils import timezone
from rest_framework import serializers

from .models import TransportRequest, Trip, Vehicle

PHONE = r'^\+?[0-9]{9,15}$'


class RequestCreateSerializer(serializers.ModelSerializer):
    requester_phone = serializers.RegexField(PHONE)

    class Meta:
        model = TransportRequest
        fields = ['deceased_name', 'place', 'needed_on', 'requester_name',
                  'requester_phone', 'notes']

    def validate_needed_on(self, value):
        if value < timezone.localdate() - datetime.timedelta(days=1):
            raise serializers.ValidationError('التاريخ فات')
        return value


class TripSerializer(serializers.ModelSerializer):
    driver_name = serializers.CharField(source='driver.name', read_only=True)
    ends_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Trip
        fields = ['id', 'vehicle', 'driver', 'driver_name', 'depart_at', 'duration_hours',
                  'ends_at', 'status', 'started_at', 'finished_at']
        read_only_fields = ['status', 'started_at', 'finished_at']


class RequestSerializer(serializers.ModelSerializer):
    trip = TripSerializer(read_only=True)

    class Meta:
        model = TransportRequest
        fields = ['id', 'deceased_name', 'place', 'needed_on', 'requester_name',
                  'requester_phone', 'notes', 'source', 'status', 'reason', 'created_at', 'trip']


class DriverTripSerializer(serializers.ModelSerializer):
    """السواق يشوف اللي يحتاجه للمشوار بس"""
    deceased_name = serializers.CharField(source='request.deceased_name')
    place = serializers.CharField(source='request.place')
    contact_name = serializers.CharField(source='request.requester_name')
    contact_phone = serializers.CharField(source='request.requester_phone')
    notes = serializers.CharField(source='request.notes')

    class Meta:
        model = Trip
        fields = ['id', 'deceased_name', 'place', 'contact_name', 'contact_phone', 'notes',
                  'depart_at', 'duration_hours', 'status']


class VehicleSerializer(serializers.ModelSerializer):
    current_location = serializers.CharField(read_only=True)

    class Meta:
        model = Vehicle
        fields = ['id', 'name', 'plate', 'current_location']