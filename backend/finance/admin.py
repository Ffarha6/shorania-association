from django.contrib import admin

from .models import Category, Expense, OtherIncome


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['date', 'category', 'amount', 'campaign', 'cancelled']
    list_filter = ['category', 'cancelled']

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(OtherIncome)
class OtherIncomeAdmin(admin.ModelAdmin):
    list_display = ['date', 'description', 'amount', 'cancelled']

    def has_delete_permission(self, request, obj=None):
        return False


admin.site.register(Category)