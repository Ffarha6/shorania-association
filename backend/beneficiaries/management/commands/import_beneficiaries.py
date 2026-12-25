import csv
import re
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import Village
from beneficiaries.models import Beneficiary, national_id_validator

NAME_COLS = ['الاسم']
ID_COLS = ['الرقم القومي']
PHONE_COLS = ['رقم التلفون', 'رقم التليفون', 'الموبايل']
PHONE_RE = re.compile(r'^01[0125][0-9]{8}$')
SHOW = 40


def digits(value):
    if value is None:
        return ''
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return re.sub(r'\D', '', str(value))


def pick(row, names):
    for name in names:
        if name in row:
            return row[name]
    return None


def village_from_title(title):
    match = re.search(r'\(\s*([^()]*نجع[^()]*?)\s*\)', title) or re.search(r'(نجع\s+\S+)', title)
    return ' '.join(match.group(1).split()) if match else ''


def read_rows(path):
    """بترجع (الصفوف، نص العنوان اللي فوق الجدول، رقم أول صف بيانات في الشيت)"""
    suffix = Path(path).suffix.lower()
    if suffix == '.csv':
        with open(path, encoding='utf-8-sig', newline='') as f:
            return list(csv.DictReader(f)), '', 2
    if suffix == '.xlsx':
        try:
            from openpyxl import load_workbook
        except ImportError:
            raise CommandError('نزلي المكتبة الأول: pip install openpyxl')
        sheet = load_workbook(path, read_only=True, data_only=True).active
        rows = list(sheet.iter_rows(values_only=True))
        for index, row in enumerate(rows[:20]):
            cells = [str(c).strip() if c is not None else '' for c in row]
            if any(c in NAME_COLS for c in cells):
                title = ' '.join(str(c) for r in rows[:index] for c in r if c)
                body = [dict(zip(cells, r)) for r in rows[index + 1:]
                        if any(c not in (None, '') for c in r)]
                return body, title, index + 2
        return [], '', 2
    raise CommandError('الملف لازم يبقى .xlsx أو .csv')


def enroll(person, program):
    from programs.models import Enrollment
    Enrollment.objects.get_or_create(beneficiary=person, program=program)


class Command(BaseCommand):
    help = 'استيراد مستحقين نجع واحد من Excel أو CSV'

    def add_arguments(self, parser):
        parser.add_argument('path')
        parser.add_argument('--village', help='اسم النجع. لو مش مكتوب بياخده من عنوان الشيت')
        parser.add_argument('--create-village', action='store_true', help='يضيف النجع لو مش موجود')
        parser.add_argument('--program', help='اسم برنامج يتسجلوا مستحقين فيه (زي شنطة رمضان)')
        parser.add_argument('--save', action='store_true', help='من غيرها بيراجع بس')

    @transaction.atomic
    def handle(self, *args, **options):
        rows, title, first_line = read_rows(options['path'])
        if not rows or not any(c in rows[0] for c in NAME_COLS):
            raise CommandError('مش لاقي عمود "الاسم" في الملف')

        village_name = options['village'] or village_from_title(title)
        if not village_name:
            raise CommandError('مش لاقي اسم النجع في الشيت. اكتبيه بـ --village')
        village = Village.objects.filter(name=village_name).first()
        if not village and options['create_village']:
            village = Village.objects.create(name=village_name)
        if not village:
            raise CommandError(f'النجع "{village_name}" مش موجود. ضيفيه من لوحة الإدارة، أو استخدمي --create-village')
        self.stdout.write(f'النجع: {village.name}')

        program = None
        if options['program']:
            from programs.models import Program
            program_name = options['program']
            program = Program.objects.filter(name=program_name).first()
            if not program:
                raise CommandError(f'البرنامج "{program_name}" مش موجود. ضيفيه من لوحة الإدارة')

        added = skipped = 0
        notes = []
        seen = set()

        for line, row in enumerate(rows, start=first_line):
            name = ' '.join(str(pick(row, NAME_COLS) or '').split())
            if not name:
                notes.append(f'سطر {line}: الاسم فاضي، اتخطى')
                skipped += 1
                continue

            raw_id = digits(pick(row, ID_COLS))
            full_id, partial = None, ''
            if len(raw_id) == 14:
                try:
                    national_id_validator(raw_id)
                    full_id = raw_id
                except ValidationError:
                    notes.append(f'سطر {line} ({name}): رقم قومي 14 رقم بس شكله غلط')
            elif raw_id:
                partial = raw_id
                if len(raw_id) < 5:
                    notes.append(f'سطر {line} ({name}): الرقم القومي قصير جدًا')

            phone = digits(pick(row, PHONE_COLS))
            if len(phone) == 10 and phone.startswith('1'):
                phone = '0' + phone
            if phone and not PHONE_RE.match(phone):
                notes.append(f'سطر {line} ({name}): رقم التليفون غير صحيح، اتسجل فاضي')
                phone = ''

            key = (name, full_id or partial, phone)
            same = Beneficiary.objects.filter(
                village=village, full_name=name, phone=phone,
                national_id=full_id, national_id_partial=partial).first()
            if key in seen or same:
                notes.append(f'سطر {line} ({name}): متكرر بنفس البيانات، اتخطى')
                skipped += 1
                if same and program:
                    enroll(same, program)
                continue
            seen.add(key)

            if full_id and Beneficiary.objects.filter(national_id=full_id).exists():
                notes.append(f'سطر {line} ({name}): الرقم القومي متسجل لشخص تاني، اتخطى')
                skipped += 1
                continue

            if Beneficiary.objects.filter(village=village, full_name=name).exists():
                notes.append(f'سطر {line} ({name}): نفس الاسم في النجع، اتسجل ومحتاج مراجعة')
            if phone and Beneficiary.objects.exclude(village=village).filter(phone=phone).exists():
                notes.append(f'سطر {line} ({name}): نفس الموبايل في نجع تاني، محتاج مراجعة')

            person = Beneficiary.objects.create(
                full_name=name, national_id=full_id, national_id_partial=partial,
                phone=phone, village=village, status='active', source='import')
            if program:
                enroll(person, program)
            added += 1

        if not options['save']:
            transaction.set_rollback(True)

        for message in notes[:SHOW]:
            self.stdout.write(message)
        if len(notes) > SHOW:
            self.stdout.write(f'... و{len(notes) - SHOW} ملاحظة كمان')
        state = 'اتحفظ' if options['save'] else 'مراجعة بس، مفيش حاجة اتحفظت'
        self.stdout.write(f'اتضاف: {added} | اتخطى: {skipped} | ملاحظات: {len(notes)} ({state})')