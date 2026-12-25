from django.urls import path
from . import views

app_name = 'finance'

urlpatterns = [
    path('categories/', views.CategoryList.as_view()),
    path('expenses/', views.ExpenseList.as_view()),
    path('expenses/<int:pk>/receipt/', views.receipt),
    path('incomes/', views.IncomeList.as_view()),
    path('<str:kind>/<int:pk>/cancel/', views.cancel),
    path('report/', views.report),
    path('report/csv/', views.report_csv),
]