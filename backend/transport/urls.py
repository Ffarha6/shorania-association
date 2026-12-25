from django.urls import path
from . import views

app_name = 'transport'

urlpatterns = [
    path('request/', views.request_service),
    path('requests/', views.RequestList.as_view()),
    path('requests/<int:pk>/schedule/', views.schedule),
    path('requests/<int:pk>/close/', views.close_request),
    path('vehicles/', views.vehicles),
    path('vehicles/<int:pk>/location/', views.set_location),
    path('stats/', views.stats),
    path('my-trips/', views.my_trips),
    path('trips/<int:pk>/<str:action>/', views.trip_action),
]