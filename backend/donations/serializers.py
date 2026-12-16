from django.db.models import Sum
from rest_framework import serializers

from .models import Campaign, Channel, Donation


class CampaignSerializer(serializers.ModelSerializer):
    is_open = serializers.BooleanField(default=True)
    collected = serializers.SerializerMethodField()

    class Meta:
        model = Campaign
        fields = ['id', 'title', 'description', 'program', 'goal', 'image', 'is_open', 'collected']

    def get_collected(self, obj):
        total = obj.donations.filter(status='confirmed').aggregate(s=Sum('amount'))['s']
        return total or 0


class ChannelSerializer(serializers.ModelSerializer):
    class Meta:
        model = Channel
        fields = ['id', 'method', 'title', 'account', 'holder']


class DonateSerializer(serializers.ModelSerializer):
    campaign = serializers.PrimaryKeyRelatedField(
        queryset=Campaign.objects.filter(is_open=True))
    channel = serializers.PrimaryKeyRelatedField(
        queryset=Channel.objects.filter(is_active=True))

    class Meta:
        model = Donation
        fields = ['campaign', 'channel', 'amount', 'donor_name', 'donor_phone',
                  'hide_name', 'reference', 'receipt']
        validators = []

    def validate_receipt(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('أقصى حجم 5 ميجا')
        return value

    def validate(self, data):
        data['reference'] = data.get('reference', '').strip()
        if not data['reference'] and not data.get('receipt'):
            raise serializers.ValidationError('ارفع صورة الإيصال أو اكتب رقم العملية')
        if data['reference'] and Donation.objects.exclude(status='rejected').filter(
                channel=data['channel'], reference=data['reference']).exists():
            raise serializers.ValidationError({'reference': 'رقم العملية متسجل قبل كده'})
        return data


class MyDonationSerializer(serializers.ModelSerializer):
    campaign = serializers.CharField(source='campaign.title')

    class Meta:
        model = Donation
        fields = ['campaign', 'amount', 'status', 'reject_reason', 'tracking_code', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    campaign = serializers.CharField(source='campaign.title')
    channel = serializers.CharField(source='channel.__str__')
    has_receipt = serializers.SerializerMethodField()

    class Meta:
        model = Donation
        fields = ['id', 'campaign', 'channel', 'amount', 'donor_name', 'donor_phone',
                  'hide_name', 'reference', 'has_receipt', 'status', 'reject_reason',
                  'tracking_code', 'created_at']

    def get_has_receipt(self, obj):
        return bool(obj.receipt)