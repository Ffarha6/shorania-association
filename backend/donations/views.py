from django.db import transaction
from django.db.models import Count, Sum
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

from beneficiaries.views import Pages
from .models import Campaign, Channel, Donation
from .permissions import CanManageDonations
from .serializers import (CampaignSerializer, ChannelSerializer, DonateSerializer,
                          MyDonationSerializer, ReviewSerializer)


class GuestLimit(AnonRateThrottle):
    scope = 'donate_guest'
    rate = '10/hour'


class UserLimit(UserRateThrottle):
    scope = 'donate_user'
    rate = '30/hour'


# ══════════ للناس ══════════

class CampaignList(generics.ListAPIView):
    serializer_class = CampaignSerializer
    permission_classes = [AllowAny]
    queryset = Campaign.objects.filter(is_open=True)


@api_view(['GET'])
@permission_classes([AllowAny])
def campaign_detail(request, pk):
    campaign = get_object_or_404(Campaign, pk=pk)
    data = CampaignSerializer(campaign, context={'request': request}).data
    data['recent_donors'] = [
        {'name': d.public_name, 'amount': d.amount}
        for d in campaign.donations.filter(status='confirmed')[:20]]
    return Response(data)


class ChannelList(generics.ListAPIView):
    serializer_class = ChannelSerializer
    permission_classes = [AllowAny]
    queryset = Channel.objects.filter(is_active=True)


@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([GuestLimit, UserLimit])
def donate(request):
    form = DonateSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    donor = request.user if request.user.is_authenticated else None
    donation = form.save(donor=donor)
    return Response({
        'tracking_code': donation.tracking_code,
        'message': 'جزاك الله خيرًا. تبرعك في انتظار تأكيد وصول المبلغ',
    }, status=201)


@api_view(['GET'])
@permission_classes([AllowAny])
@throttle_classes([GuestLimit, UserLimit])
def track(request, code):
    donation = get_object_or_404(Donation, tracking_code=code.upper())
    return Response(MyDonationSerializer(donation).data)


class MyDonations(generics.ListAPIView):
    serializer_class = MyDonationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Donation.objects.filter(donor=self.request.user)


# ══════════ مسؤول التبرعات ══════════

class ManageCampaigns(generics.ListCreateAPIView):
    serializer_class = CampaignSerializer
    permission_classes = [CanManageDonations]
    queryset = Campaign.objects.all()


class ManageCampaignDetail(generics.RetrieveUpdateAPIView):
    serializer_class = CampaignSerializer
    permission_classes = [CanManageDonations]
    queryset = Campaign.objects.all()

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class ReviewList(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [CanManageDonations]
    pagination_class = Pages

    def get_queryset(self):
        qs = Donation.objects.select_related('campaign', 'channel')
        p = self.request.query_params
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('campaign', '').isdigit():
            qs = qs.filter(campaign_id=p['campaign'])
        if p.get('reference'):
            qs = qs.filter(reference__icontains=p['reference'])
        return qs


@api_view(['POST'])
@permission_classes([CanManageDonations])
@transaction.atomic
def review(request, pk):
    donation = get_object_or_404(Donation.objects.select_for_update(), pk=pk)
    if donation.status != 'pending':
        raise ValidationError({'error': 'التبرع ده اتراجع قبل كده'})
    action = request.data.get('action')
    reason = (request.data.get('reason') or '').strip()
    if action not in ['confirm', 'reject']:
        raise ValidationError({'action': 'confirm أو reject'})
    if action == 'reject' and not reason:
        raise ValidationError({'reason': 'لازم تكتب السبب'})

    donation.status = 'confirmed' if action == 'confirm' else 'rejected'
    donation.reject_reason = reason if action == 'reject' else ''
    donation.reviewed_by = request.user
    donation.reviewed_at = timezone.now()
    donation.save()
    return Response(ReviewSerializer(donation).data)


@api_view(['GET'])
@permission_classes([CanManageDonations])
def receipt(request, pk):
    donation = get_object_or_404(Donation, pk=pk)
    if not donation.receipt:
        raise Http404
    return FileResponse(donation.receipt.open('rb'))


@api_view(['GET'])
@permission_classes([CanManageDonations])
def summary(request):
    confirmed = Donation.objects.filter(status='confirmed')
    return Response({
        'total': confirmed.aggregate(s=Sum('amount'))['s'] or 0,
        'count': confirmed.count(),
        'pending': Donation.objects.filter(status='pending').count(),
        'by_campaign': list(confirmed.values('campaign__title')
                            .annotate(total=Sum('amount'), count=Count('id')).order_by('-total')),
        'by_channel': list(confirmed.values('channel__title')
                           .annotate(total=Sum('amount'), count=Count('id')).order_by('-total')),
    })