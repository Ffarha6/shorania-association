from django.urls import path
from . import views

app_name = 'quran'

urlpatterns = [
    path('teachers/', views.TeacherList.as_view()),
    path('circles/', views.CircleList.as_view()),
    path('students/', views.StudentList.as_view()),
    path('students/bulk/', views.bulk_students),
    path('students/<int:pk>/', views.StudentDetail.as_view()),
    path('students/<int:pk>/report/', views.report),
    path('attendance/', views.attendance),
    path('progress/', views.ProgressList.as_view()),
    path('competitions/', views.CompetitionList.as_view()),
    path('competitions/<int:pk>/results/', views.results),
    path('register/', views.register_student),
    path('follow/', views.follow),
    path('my-students/', views.followed),
]