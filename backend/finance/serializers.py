from rest_framework import serializers

from .models import Category, Expense, OtherIncome


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name']


class ExpenseSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Expense
        fields = ['id', 'category', 'category_name', 'campaign', 'amount', 'date',
                  'description', 'receipt', 'cancelled', 'cancel_reason']
        read_only_fields = ['cancelled', 'cancel_reason']


class OtherIncomeSerializer(serializers.ModelSerializer):
    class Meta:
        model = OtherIncome
        fields = ['id', 'campaign', 'amount', 'date', 'description', 'cancelled', 'cancel_reason']
        read_only_fields = ['cancelled', 'cancel_reason']