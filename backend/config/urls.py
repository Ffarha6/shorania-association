from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/admin/users/', include('accounts.admin_urls')),
    path('api/admin/admins/', include('accounts.admins_urls')),
    path('api/beneficiaries/', include('beneficiaries.urls')),
    path('api/programs/', include('programs.urls')),
    path('api/quran/', include('quran.urls')),
    path('api/donations/', include('donations.urls')),
    path('api/members/', include('members.urls')),
    path('api/finance/', include('finance.urls')),
    path('api/transport/', include('transport.urls')),
    path('api/volunteers/', include('volunteers.urls')),
]