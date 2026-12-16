from datetime import timedelta

import requests
from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone

from members.models import Member, Reminder


class Command(BaseCommand):
    help = 'يفكر الأعضاء قبل موعد الدفع بيوم وفي يوم الدفع'

    def handle(self, *args, **options):
        today = timezone.localdate()
        due = Member.objects.filter(status='active',
                                    next_due__in=[today, today + timedelta(days=1)])
        sent, manual = 0, []
        for m in due.select_related('user', 'plan'):
            if Reminder.objects.filter(member=m, due_date=m.next_due, sent_on=today).exists():
                continue
            if not (m.user and m.user.email):
                manual.append(f'{m.full_name} - {m.phone}')
                continue
            try:
                requests.post(
                    'https://api.resend.com/emails',
                    headers={'Authorization': f'Bearer {settings.RESEND_API_KEY}'},
                    json={'from': settings.DEFAULT_FROM_EMAIL, 'to': [m.user.email],
                          'subject': 'تذكير بموعد الاشتراك - جمعية أبناء الشورانية',
                          'text': f'موعد دفع {m.plan.name} ({m.plan.price} جنيه) يوم {m.next_due}'},
                    timeout=10,
                ).raise_for_status()
            except requests.RequestException as e:
                self.stderr.write(f'{m.full_name}: {e}')
                continue
            Reminder.objects.create(member=m, due_date=m.next_due, sent_on=today)
            sent += 1
        self.stdout.write(f'اتبعت: {sent}')
        for line in manual:
            self.stdout.write(f'محتاج اتصال: {line}')