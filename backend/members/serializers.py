from rest_framework import serializers

from donations.models import Channel
from .models import Founder, Plan, Member, Payment


class FounderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Founder
        fields = ['id', 'name', 'role', 'since_year', 'bio', 'photo', 'order']


class PlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Plan
        fields = ['id', 'name', 'months', 'price']


class MemberSerializer(serializers.ModelSerializer):
    number = serializers.CharField(read_only=True)
    is_paid = serializers.BooleanField(read_only=True)
    plan_name = serializers.CharField(source='plan.name', read_only=True)

    class Meta:
        model = Member
        fields = ['id', 'number', 'full_name', 'phone', 'national_id', 'village', 'photo',
                  'plan', 'plan_name', 'status', 'next_due', 'is_paid']


class ApplySerializer(serializers.ModelSerializer):
    """طلب عضوية جديد: الموبايل والرقم القومي إجباري"""
    plan = serializers.PrimaryKeyRelatedField(queryset=Plan.objects.filter(is_active=True))

    class Meta:
        model = Member
        fields = ['full_name', 'phone', 'national_id', 'village', 'photo', 'plan']
        extra_kwargs = {
            'phone': {'required': True, 'allow_blank': False},
            'national_id': {'required': True, 'allow_null': False, 'allow_blank': False,
                            'validators': Member._meta.get_field('national_id').validators},
        }


class PaySerializer(serializers.ModelSerializer):
    plan = serializers.PrimaryKeyRelatedField(queryset=Plan.objects.filter(is_active=True))
    channel = serializers.PrimaryKeyRelatedField(queryset=Channel.objects.filter(is_active=True))

    class Meta:
        model = Payment
        fields = ['plan', 'channel', 'reference', 'receipt']

    def validate(self, data):
        if not data.get('reference') and not data.get('receipt'):
            raise serializers.ValidationError('ارفع صورة الإيصال أو اكتب رقم العملية')
        ref = data.get('reference')
        if ref and Payment.objects.exclude(status='rejected').filter(
                channel=data['channel'], reference=ref).exists():
            raise serializers.ValidationError({'reference': 'رقم العملية متسجل قبل كده'})
        receipt = data.get('receipt')
        if receipt and receipt.size > 5 * 1024 * 1024:
            raise serializers.ValidationError({'receipt': 'أقصى حجم 5 ميجا'})
        return data


class PaymentSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.full_name', read_only=True)

    class Meta:
        model = Payment
        fields = ['id', 'member', 'member_name', 'plan', 'amount', 'channel', 'reference',
                  'status', 'reject_reason', 'covers_until', 'created_at']