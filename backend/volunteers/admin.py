from django.contrib import admin

from .models import Application, Lesson

admin.site.register(Application)
admin.site.register(Lesson, exclude=['completed_by'])
