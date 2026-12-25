from rest_framework import serializers

from .models import Program, Cycle, Vendor, Enrollment
from .permissions import managed_programs


class ProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = Program
        fields = ['id', 'name', 'kind', 'is_active']


class CycleSerializer(serializers.ModelSerializer):
    is_open = serializers.BooleanField(default=True)

    class Meta:
        model = Cycle
        fields = ['id', 'program', 'name', 'starts_on', 'package_value', 'is_open']

    def validate_program(self, program):
        if program.kind != 'seasonal':
            raise serializers.ValidationError('الدورات للبرامج الموسمية بس')
        if not managed_programs(self.context['request'].user).filter(pk=program.pk).exists():
            raise serializers.ValidationError('البرنامج مش من صلاحياتك')
        return program


class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = ['id', 'name', 'kind', 'phone']


class EnrollmentSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='beneficiary.full_name', read_only=True)
    village = serializers.CharField(source='beneficiary.village.name', read_only=True)
    is_active = serializers.BooleanField(default=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'beneficiary', 'name', 'village', 'program', 'vendor', 'details',
                  'amount', 'card_code', 'is_active', 'stop_reason']

    def validate(self, data):
        program = data.get('program') or self.instance.program
        if not managed_programs(self.context['request'].user).filter(pk=program.pk).exists():
            raise serializers.ValidationError('البرنامج مش من صلاحياتك')
        if self.instance:
            for field in ['beneficiary', 'program']:
                if field in data and data[field] != getattr(self.instance, field):
                    raise serializers.ValidationError('المستحق والبرنامج مبيتغيروش')
        elif data['beneficiary'].status != 'active':
            raise serializers.ValidationError('المستحق ده حالته مش نشطة')
        return data


class DeliverySearchSerializer(serializers.ModelSerializer):
    """أقل بيانات ممكنة للصيدلية والسوبر ماركت ومسؤول النجع"""
    name = serializers.CharField(source='beneficiary.full_name')
    village = serializers.CharField(source='beneficiary.village.name')
    id_last_digits = serializers.SerializerMethodField()
    program = serializers.CharField(source='program.name')
    received = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = ['id', 'name', 'village', 'id_last_digits', 'program', 'details',
                  'amount', 'card_code', 'received']

    def get_id_last_digits(self, obj):
        b = obj.beneficiary
        return (b.national_id or b.national_id_partial)[-4:]

    def get_received(self, obj):
        period = self.context['periods'].get(obj.id)
        return bool(period) and obj.disbursements.filter(period=period, cancelled=False).exists()