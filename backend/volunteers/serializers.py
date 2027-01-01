from rest_framework import serializers

from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    age = serializers.IntegerField(min_value=18, max_value=90, error_messages={'min_value': 'التطوع من سن 18 سنة'})
    name = serializers.SerializerMethodField()
    phone = serializers.CharField(source='user.phone', read_only=True)
    village_name = serializers.CharField(source='village.name', read_only=True)

    class Meta:
        model = Application
        fields = ['id', 'name', 'phone', 'village', 'village_name', 'age', 'area', 'skills',
                  'availability', 'status', 'note', 'created_at']
        read_only_fields = ['status', 'note', 'created_at']

    def get_name(self, obj):
        return obj.user.get_full_name() or obj.user.username
