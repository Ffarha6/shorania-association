from django.db import transaction
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from beneficiaries.views import Pages
from .models import TransportRequest, Trip, Vehicle, VehicleLocation, Driver
from .permissions import CanManageTransport, IsDriver
from .serializers import (RequestCreateSerializer, RequestSerializer, TripSerializer,
                          DriverTripSerializer, VehicleSerializer)


class GuestLimit(AnonRateThrottle):
    scope = 'transport_guest'
    rate = '5/hour'


class UserLimit(UserRateThrottle):
    scope = 'transport_user'
    rate = '20/hour'


def log_location(vehicle, place, user):
    place = (place or '').strip()
    if not place:
        raise ValidationError({'location': 'اكتب مكان العربية'})
    VehicleLocation.objects.create(vehicle=vehicle, place=place[:200], by=user)


# ══════════ الأهالي ══════════

@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([GuestLimit, UserLimit])
def request_service(request):
    form = RequestCreateSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    form.save(source='web')
    return Response({'message': 'تم استلام طلبكم، وهنتواصل معاكم في أسرع وقت'}, status=201)


# ══════════ الإدارة ══════════

class RequestList(generics.ListCreateAPIView):
    permission_classes = [CanManageTransport]
    pagination_class = Pages

    def get_serializer_class(self):
        return RequestCreateSerializer if self.request.method == 'POST' else RequestSerializer

    def get_queryset(self):
        qs = TransportRequest.objects.select_related('trip__driver')
        status = self.request.query_params.get('status')
        return qs.filter(status=status) if status else qs

    def perform_create(self, serializer):
        serializer.save(source='phone', created_by=self.request.user)


@api_view(['POST'])
@permission_classes([CanManageTransport])
@transaction.atomic
def schedule(request, pk):
    item = get_object_or_404(TransportRequest.objects.select_for_update(), pk=pk)
    if item.status != 'new':
        raise ValidationError({'error': 'الطلب ده اتحدد له ميعاد أو اتقفل'})

    form = TripSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    data = form.validated_data
    if not data['driver'].is_active or not data['vehicle'].is_active:
        raise ValidationError({'error': 'السواق أو العربية مش شغالين'})

    trip = Trip(request=item, **data)
    if trip.clashes():
        raise ValidationError({'error': 'العربية أو السواق عندهم رحلة في نفس الوقت'})
    trip.save()
    item.status = 'scheduled'
    item.save(update_fields=['status'])
    return Response(TripSerializer(trip).data, status=201)


@api_view(['POST'])
@permission_classes([CanManageTransport])
@transaction.atomic
def close_request(request, pk):
    """رفض أو إلغاء بسبب"""
    item = get_object_or_404(TransportRequest.objects.select_for_update(), pk=pk)
    reason = (request.data.get('reason') or '').strip()
    action = request.data.get('action')
    if action not in ['reject', 'cancel'] or not reason:
        raise ValidationError({'error': 'ابعت reject أو cancel ومعاها السبب'})
    if item.status in ['done', 'rejected', 'cancelled']:
        raise ValidationError({'error': 'الطلب ده اتقفل قبل كده'})
    trip = getattr(item, 'trip', None)
    if trip and trip.status == 'on_trip':
        raise ValidationError({'error': 'الرحلة في الطريق دلوقتي'})
    if trip:
        trip.status = 'cancelled'
        trip.save(update_fields=['status'])
    item.status = 'rejected' if action == 'reject' else 'cancelled'
    item.reason = reason
    item.save(update_fields=['status', 'reason'])
    return Response(RequestSerializer(item).data)


@api_view(['GET'])
@permission_classes([CanManageTransport])
def vehicles(request):
    data = []
    for v in Vehicle.objects.filter(is_active=True):
        row = VehicleSerializer(v).data
        row['trips'] = TripSerializer(
            v.trip_set.filter(status__in=Trip.ACTIVE), many=True).data
        data.append(row)
    return Response(data)


@api_view(['POST'])
@permission_classes([CanManageTransport])
def set_location(request, pk):
    vehicle = get_object_or_404(Vehicle, pk=pk, is_active=True)
    log_location(vehicle, request.data.get('location'), request.user)
    return Response(VehicleSerializer(vehicle).data)


@api_view(['GET'])
@permission_classes([CanManageTransport])
def stats(request):
    trips = Trip.objects.filter(status='done')
    year, month = request.query_params.get('year', ''), request.query_params.get('month', '')
    if year.isdigit():
        trips = trips.filter(finished_at__year=year)
    if month.isdigit():
        trips = trips.filter(finished_at__month=month)
    return Response({
        'done_trips': trips.count(),
        'by_driver': list(trips.values('driver__name').annotate(n=Count('id')).order_by('-n')),
    })


# ══════════ السواق ══════════

@api_view(['GET'])
@permission_classes([IsDriver])
def my_trips(request):
    trips = Trip.objects.filter(driver=request.user.driver,
                                status__in=Trip.ACTIVE).select_related('request')
    return Response(DriverTripSerializer(trips, many=True).data)


@api_view(['POST'])
@permission_classes([IsDriver])
@transaction.atomic
def trip_action(request, pk, action):
    trip = get_object_or_404(Trip.objects.select_for_update(), pk=pk, driver=request.user.driver)
    location = request.data.get('location')
    now = timezone.now()

    if action == 'start' and trip.status == 'scheduled':
        if Trip.objects.filter(vehicle=trip.vehicle, status='on_trip').exists():
            raise ValidationError({'error': 'العربية في رحلة تانية دلوقتي'})
        log_location(trip.vehicle, location, request.user)
        trip.status, trip.started_at = 'on_trip', now
    elif action == 'update' and trip.status == 'on_trip':
        log_location(trip.vehicle, location, request.user)
        return Response({'message': 'تم تحديث المكان'})
    elif action == 'finish' and trip.status == 'on_trip':
        log_location(trip.vehicle, location, request.user)
        trip.status, trip.finished_at = 'done', now
        trip.request.status = 'done'
        trip.request.save(update_fields=['status'])
    else:
        raise ValidationError({'error': 'الإجراء ده مش مناسب لحالة الرحلة'})

    trip.save()
    return Response({'status': trip.status})