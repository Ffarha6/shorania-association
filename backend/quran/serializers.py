from rest_framework import serializers

from .models import Teacher, Circle, Student, Progress, Competition, CompetitionResult


def four_part_name(value):
    value = ' '.join(value.split())
    if len(value.split()) < 4:
        raise serializers.ValidationError('اكتب الاسم رباعي')
    return value


class TeacherSerializer(serializers.ModelSerializer):
    is_active = serializers.BooleanField(default=True)

    class Meta:
        model = Teacher
        fields = ['id', 'name', 'phone', 'user', 'is_active']


class CircleSerializer(serializers.ModelSerializer):
    teacher_name = serializers.CharField(source='teacher.name', read_only=True)
    is_active = serializers.BooleanField(default=True)

    class Meta:
        model = Circle
        fields = ['id', 'name', 'teacher', 'teacher_name', 'schedule', 'is_active']


class StudentSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=150, validators=[four_part_name])

    class Meta:
        model = Student
        fields = ['id', 'full_name', 'circle', 'status', 'follow_code']


class BulkStudentsSerializer(serializers.Serializer):
    names = serializers.ListField(child=serializers.CharField(max_length=150), allow_empty=False)
    circle = serializers.PrimaryKeyRelatedField(queryset=Circle.objects.all())


class ProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Progress
        fields = ['id', 'student', 'date', 'kind', 'portion', 'grade', 'note']


class CompetitionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Competition
        fields = ['id', 'name', 'date', 'description']


class ResultSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)

    class Meta:
        model = CompetitionResult
        fields = ['student', 'student_name', 'score', 'rank']
        validators = []