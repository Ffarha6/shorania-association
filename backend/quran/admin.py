from django.contrib import admin

from .models import (Teacher, Circle, Student, Attendance, Progress,
                     Competition, CompetitionResult)


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'circle', 'status', 'follow_code']
    list_filter = ['status', 'circle']
    search_fields = ['full_name', 'follow_code']


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = ['student', 'date', 'status']
    list_filter = ['date', 'status']


@admin.register(Progress)
class ProgressAdmin(admin.ModelAdmin):
    list_display = ['student', 'date', 'kind', 'grade']


admin.site.register([Teacher, Circle, Competition, CompetitionResult])