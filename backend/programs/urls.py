from django.urls import path
from . import views

app_name = 'programs'

urlpatterns = [
    path('', views.ProgramList.as_view()),
    path('vendors/', views.VendorList.as_view()),
    path('cycles/', views.CycleList.as_view()),
    path('cycles/<int:pk>/generate/', views.generate_list),
    path('enrollments/', views.EnrollmentList.as_view()),
    path('enrollments/<int:pk>/', views.EnrollmentDetail.as_view()),
    path('report/', views.report),
    path('deliver/search/', views.search),
    path('deliver/', views.deliver),
    path('deliveries/<int:pk>/cancel/', views.cancel),
]