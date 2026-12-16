from django.urls import path
from . import views

app_name = 'members'

urlpatterns = [
    path('founders/', views.FounderList.as_view()),
    path('plans/', views.PlanList.as_view()),
    path('apply/', views.apply),
    path('me/', views.me),
    path('pay/', views.pay),
    path('verify/<str:token>/', views.verify_card),
    path('', views.MemberList.as_view()),
    path('<int:pk>/', views.MemberDetail.as_view()),
    path('<int:pk>/cash/', views.cash),
    path('payments/', views.PaymentList.as_view()),
    path('payments/<int:pk>/review/', views.review),
    path('payments/<int:pk>/receipt/', views.receipt),
]