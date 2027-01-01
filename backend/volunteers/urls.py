from django.urls import path

from . import views

urlpatterns = [
    path('me/', views.me),
    path('lessons/<int:pk>/done/', views.complete_lesson),
    path('applications/', views.applications),
    path('applications/<int:pk>/decide/', views.decide),
]
