from rest_framework import serializers

from accounts.models import Village
from .models import Beneficiary, AidRequest, DataUpdateRequest, national_id_validator

PHONE = r'^01[0125][0-9]{8}$'


class VillageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Village
        fields = ['id', 'name']


class BeneficiarySerializer(serializers.ModelSerializer):
    village_name = serializers.CharField(source='village.name', read_only=True)
    missing_fields = serializers.ListField(read_only=True)

    class Meta:
        model = Beneficiary
        fields = ['id', 'full_name', 'national_id', 'national_id_partial', 'phone', 'village',
                  'village_name', 'address', 'household_type', 'members_count', 'status',
                  'status_reason', 'needs_update', 'missing_fields', 'updated_at']

    def validate(self, data):
        if not self.instance and not data.get('national_id'):
            raise serializers.ValidationError({'national_id': 'الرقم القومي الكامل مطلوب'})
        return data


class PersonDataSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    national_id = serializers.CharField(validators=[national_id_validator])
    phone = serializers.RegexField(PHONE)
    village = serializers.PrimaryKeyRelatedField(queryset=Village.objects.all())
    address = serializers.CharField(required=False, allow_blank=True, default='')
    household_type = serializers.ChoiceField(choices=Beneficiary.HOUSEHOLD)
    members_count = serializers.IntegerField(min_value=1, max_value=30)

    def validate(self, data):
        if data['household_type'] == 'individual':
            data['members_count'] = 1
        return data


class ApplySerializer(PersonDataSerializer):
    aid_type = serializers.ChoiceField(choices=AidRequest.TYPES)
    description = serializers.CharField()
    document = serializers.FileField(required=False)

    def validate_document(self, value):
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('أقصى حجم 5 ميجا')
        if value.name.rsplit('.', 1)[-1].lower() not in ['pdf', 'jpg', 'jpeg', 'png']:
            raise serializers.ValidationError('المسموح PDF أو صورة')
        return value


class MyRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = AidRequest
        fields = ['id', 'aid_type', 'description', 'status', 'decision_note', 'created_at']


class AidRequestSerializer(serializers.ModelSerializer):
    beneficiary = BeneficiarySerializer(read_only=True)
    logs = serializers.SerializerMethodField()

    class Meta:
        model = AidRequest
        fields = ['id', 'beneficiary', 'aid_type', 'description', 'submitted_data',
                  'status', 'decision_note', 'created_at', 'logs']

    def get_logs(self, obj):
        return list(obj.logs.values('from_status', 'to_status', 'note', 'by__username', 'at'))


class DataUpdateSerializer(serializers.ModelSerializer):
    current = BeneficiarySerializer(source='beneficiary', read_only=True)

    class Meta:
        model = DataUpdateRequest
        fields = ['id', 'current', 'data', 'status', 'created_at']