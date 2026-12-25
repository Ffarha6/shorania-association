import datetime
from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone

from donations.models import Donation
from members.models import Payment
from programs.models import Disbursement
from .models import Expense, OtherIncome


def total(queryset):
    return queryset.aggregate(s=Sum('amount'))['s'] or Decimal('0')


def as_moment(day):
    return timezone.make_aware(datetime.datetime.combine(day, datetime.time.min))


def build_report(start, end):
    """من start لحد قبل end"""
    online = {'status': 'confirmed'}
    period = {'created_at__gte': as_moment(start), 'created_at__lt': as_moment(end)}
    dated = {'date__gte': start, 'date__lt': end, 'cancelled': False}

    donations = Donation.objects.filter(**online, **period)
    payments = Payment.objects.filter(**online, **period)
    cash = OtherIncome.objects.filter(**dated)
    expenses = Expense.objects.filter(**dated)

    # الرصيد المرحل من قبل الفترة
    before = {'status': 'confirmed', 'created_at__lt': as_moment(start)}
    old = {'date__lt': start, 'cancelled': False}
    opening = (total(Donation.objects.filter(**before)) + total(Payment.objects.filter(**before))
               + total(OtherIncome.objects.filter(**old)) - total(Expense.objects.filter(**old)))

    income = {'donations': total(donations), 'memberships': total(payments), 'cash': total(cash)}
    spent = total(expenses)
    income_total = sum(income.values())

    return {
        'from': start,
        'to': end - datetime.timedelta(days=1),
        'opening_balance': opening,
        'income': {**income, 'total': income_total},
        'donations_by_campaign': list(donations.values('campaign__title')
                                      .annotate(total=Sum('amount')).order_by('-total')),
        'expenses_total': spent,
        'expenses_by_category': list(expenses.values('category__name')
                                     .annotate(total=Sum('amount')).order_by('-total')),
        'expenses': list(expenses.order_by('date').values(
            'date', 'category__name', 'campaign__title', 'description', 'amount')),
        # للعلم بس، ومش داخلة في المجموع عشان متتحسبش مرتين
        'aid_delivered': list(Disbursement.objects.filter(cancelled=False, **period)
                              .values('enrollment__program__name')
                              .annotate(total=Sum('amount')).order_by()),
        'closing_balance': opening + income_total - spent,
    }