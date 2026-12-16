import csv
from datetime import datetime

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from members.models import Member, Plan, phone_validator

COLUMNS = ['الاسم', 'الموبايل', 'الاشتراك', 'الدفع الجاي']


def clean_phone(value):
    digits = ''.join(c for c in value if c.isdigit())
    if len(digits) == 10 and digits.startswith('1'):
        digits = '0' + digits
    if digits:
        phone_validator(digits)
    return digits


def clean_date(value):
    for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%d-%m-%Y'):
        try:
            return datetime.strptime(value.strip(), fmt).date()
        except ValueError:
            pass
    raise ValueError(f'تاريخ غير مفهوم: {value}')


class Command(BaseCommand):
    help = 'استيراد الأعضاء من CSV'

    def add_arguments(self, parser):
        parser.add_argument('path')
        parser.add_argument('--save', action='store_true', help='من غيرها بيراجع بس')

    @transaction.atomic
    def handle(self, *args, **options):
        added, errors = 0, []
        with open(options['path'], encoding='utf-8-sig', newline='') as f:
            reader = csv.DictReader(f)
            missing = set(COLUMNS) - set(reader.fieldnames or [])
            if missing:
                raise CommandError(f'أعمدة ناقصة: {missing}')
            for line, row in enumerate(reader, start=2):
                try:
                    name = ' '.join(row['الاسم'].split())
                    if not name:
                        raise ValueError('الاسم فاضي')
                    phone = clean_phone(row['الموبايل'] or '')
                    plan = Plan.objects.get(name=row['الاشتراك'].strip())
                    next_due = clean_date(row['الدفع الجاي'])
                    if Member.objects.filter(full_name=name, phone=phone).exists():
                        raise ValueError('متسجل قبل كده')
                    Member.objects.create(full_name=name, phone=phone, plan=plan,
                                          next_due=next_due)
                    added += 1
                except Exception as e:
                    errors.append(f'سطر {line}: {e}')
        if not options['save']:
            transaction.set_rollback(True)
        for message in errors:
            self.stdout.write(message)
        state = 'اتحفظ' if options['save'] else 'مراجعة بس، مفيش حاجة اتحفظت'
        self.stdout.write(f'سليم: {added}، أخطاء: {len(errors)} ({state})')