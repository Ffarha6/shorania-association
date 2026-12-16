from django.urls import path
from . import views

app_name = 'beneficiaries'

urlpatterns = [
    path('villages/', views.villages),
    path('villages/stats/', views.village_stats),
    path('apply/', views.apply),
    path('my-requests/', views.MyRequests.as_view()),
    path('self-update/', views.self_update),
    path('', views.BeneficiaryList.as_view()),
    path('<int:pk>/', views.BeneficiaryDetail.as_view()),
    path('updates/', views.UpdateList.as_view()),
    path('updates/<int:pk>/review/', views.review_update),
    path('requests/', views.RequestList.as_view()),
    path('requests/<int:pk>/status/', views.change_status),
]