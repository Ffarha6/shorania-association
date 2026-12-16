from django.urls import path
from . import views

app_name = 'accounts'

urlpatterns = [
    # Authentication
    path('register/', views.register, name='register'),
    path('verify-email/', views.verify_email, name='verify-email'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout_view, name='logout'),

    # User Profile
    path('user/', views.get_user, name='get-user'),
    path('profile/', views.update_profile, name='update-profile'),

    # Password Management
    path('change-password/', views.change_password, name='change-password'),
    path('forgot-password/', views.forgot_password, name='forgot-password'),
    path('verify-reset-code/', views.verify_reset_code, name='verify-reset-code'),
    path('reset-password/', views.reset_password, name='reset-password'),

    # OAuth callback
    path('oauth/complete/', views.OAuthRedirectView.as_view(), name='oauth-complete'),
]