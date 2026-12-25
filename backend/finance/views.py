import csv
import datetime

from django.http import FileResponse, Http404, HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from beneficiaries.views import Pages
from .models import Category, Expense, OtherIncome
from .permissions import CanManageFinance
from .reports import build_report
from .serializers import CategorySerializer, ExpenseSerializer, OtherIncomeSerializer


class CategoryList(generics.ListCreateAPIView):
    serializer_class = CategorySerializer
    permission_classes = [CanManageFinance]
    queryset = Category.objects.all()


class EntryList(generics.ListCreateAPIView):
    permission_classes = [CanManageFinance]
    pagination_class = Pages
    model = None

    def get_queryset(self):
        qs = self.model.objects.all()
        p = self.request.query_params
        if p.get('year', '').isdigit():
            qs = qs.filter(date__year=p['year'])
        if p.get('month', '').isdigit():
            qs = qs.filter(date__month=p['month'])
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ExpenseList(EntryList):
    serializer_class = ExpenseSerializer
    model = Expense


class IncomeList(EntryList):
    serializer_class = OtherIncomeSerializer
    model = OtherIncome


@api_view(['POST'])
@permission_classes([CanManageFinance])
def cancel(request, kind, pk):
    model = {'expenses': Expense, 'incomes': OtherIncome}.get(kind)
    if not model:
        raise Http404
    entry = get_object_or_404(model, pk=pk, cancelled=False)
    reason = (request.data.get('reason') or '').strip()
    if not reason:
        raise ValidationError({'reason': 'لازم تكتب السبب'})
    entry.cancelled, entry.cancel_reason, entry.cancelled_by = True, reason, request.user
    entry.save(update_fields=['cancelled', 'cancel_reason', 'cancelled_by'])
    return Response({'message': 'تم الإلغاء'})


@api_view(['GET'])
@permission_classes([CanManageFinance])
def receipt(request, pk):
    expense = get_object_or_404(Expense, pk=pk)
    if not expense.receipt:
        raise Http404
    return FileResponse(expense.receipt.open('rb'))


def period_from(params):
    """?year=2026&month=12 شهري، أو ?year=2026 سنوي"""
    try:
        year = int(params.get('year', ''))
        month = params.get('month')
        if month:
            start = datetime.date(year, int(month), 1)
            end = (start + datetime.timedelta(days=32)).replace(day=1)
        else:
            start, end = datetime.date(year, 1, 1), datetime.date(year + 1, 1, 1)
    except (ValueError, OverflowError):
        raise ValidationError({'error': 'ابعت year وكمان month لو تقرير شهري'})
    return start, end


@api_view(['GET'])
@permission_classes([CanManageFinance])
def report(request):
    return Response(build_report(*period_from(request.query_params)))


def safe_cell(value):
    """عشان Excel ميشغلش أي نص على إنه معادلة"""
    text = str(value or '')
    return "'" + text if text.startswith(('=', '+', '-', '@')) else text


@api_view(['GET'])
@permission_classes([CanManageFinance])
def report_csv(request):
    data = build_report(*period_from(request.query_params))
    response = HttpResponse(content_type='text/csv; charset=utf-8-sig')
    response['Content-Disposition'] = f'attachment; filename="report-{data["from"]}.csv"'
    out = csv.writer(response)
    out.writerow(['من', data['from'], 'إلى', data['to']])
    out.writerow(['الرصيد المرحل', data['opening_balance']])
    for key, label in [('donations', 'تبرعات المنصة'), ('memberships', 'الاشتراكات'),
                       ('cash', 'إيرادات كاش'), ('total', 'إجمالي الإيرادات')]:
        out.writerow([label, data['income'][key]])
    out.writerow([])
    out.writerow(['التاريخ', 'البند', 'من تبرعات', 'التفاصيل', 'المبلغ'])
    for row in data['expenses']:
        out.writerow([row['date'], safe_cell(row['category__name']),
                      safe_cell(row['campaign__title']), safe_cell(row['description']),
                      row['amount']])
    out.writerow(['إجمالي المصروفات', data['expenses_total']])
    out.writerow(['الرصيد آخر الفترة', data['closing_balance']])
    return response