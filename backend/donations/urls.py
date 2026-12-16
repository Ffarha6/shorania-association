from django.urls import path
from . import views

app_name = 'donations'

urlpatterns = [
    path('campaigns/', views.CampaignList.as_view()),
    path('campaigns/<int:pk>/', views.campaign_detail),
    path('channels/', views.ChannelList.as_view()),
    path('donate/', views.donate),
    path('track/<str:code>/', views.track),
    path('my/', views.MyDonations.as_view()),
    path('manage/campaigns/', views.ManageCampaigns.as_view()),
    path('manage/campaigns/<int:pk>/', views.ManageCampaignDetail.as_view()),
    path('manage/', views.ReviewList.as_view()),
    path('manage/summary/', views.summary),
    path('manage/<int:pk>/review/', views.review),
    path('manage/<int:pk>/receipt/', views.receipt),
]