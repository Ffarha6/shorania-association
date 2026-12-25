import io
import re

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, Side

# عدلي السطر ده لو بيانات الجمعية اتغيرت
CHARITY_LINE = 'جمعية أبناء الشورانية للتنمية المشهرة برقم 6009 لسنة 2016 بالجيزة'

THIN = Side(style='thin')
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
HEADERS = ['الرقم', 'الاسم', 'الرقم القومي', 'رقم التلفون', 'التوقيع']
WIDTHS = [8, 34, 20, 18, 22]


def safe(value):
    """عشان Excel ميشغلش أي نص على إنه معادلة"""
    text = str(value or '')
    return "'" + text if text.startswith(('=', '+', '-', '@')) else text


def sheet_name(name):
    return re.sub(r'[\[\]:*?/\\]', ' ', name)[:31] or 'نجع'


def title_lines(cycle):
    program = cycle.program.name
    line = f'كشف بأسماء المستحقين - {program} لعام {cycle.starts_on.year}'
    if cycle.package_value:
        value = cycle.package_value
        line += f' - القيمة ({int(value) if value == int(value) else value}) جنيه'
    return [CHARITY_LINE, line]


def fill_sheet(ws, cycle, village, enrollments):
    ws.sheet_view.rightToLeft = True
    last = len(HEADERS)
    center = Alignment(horizontal='center', vertical='center', wrap_text=True)

    lines = title_lines(cycle) + [f'( {village.name} )']
    for index, text in enumerate(lines, start=1):
        ws.merge_cells(start_row=index, start_column=1, end_row=index, end_column=last)
        cell = ws.cell(row=index, column=1, value=safe(text))
        cell.font = Font(bold=True, size=14)
        cell.alignment = center
        ws.row_dimensions[index].height = 26

    header_row = len(lines) + 1
    for col, (title, width) in enumerate(zip(HEADERS, WIDTHS), start=1):
        cell = ws.cell(row=header_row, column=col, value=title)
        cell.font = Font(bold=True, size=12)
        cell.alignment = center
        cell.border = BORDER
        ws.column_dimensions[cell.column_letter].width = width

    for number, enrollment in enumerate(enrollments, start=1):
        person = enrollment.beneficiary
        row = header_row + number
        values = [number, person.full_name, person.national_id or person.national_id_partial,
                  person.phone, '']
        for col, value in enumerate(values, start=1):
            cell = ws.cell(row=row, column=col, value=safe(value) if col > 1 else value)
            cell.alignment = center
            cell.border = BORDER
            cell.font = Font(size=12)
        ws.row_dimensions[row].height = 30

    ws.print_title_rows = f'{header_row}:{header_row}'
    ws.page_setup.paperSize = ws.PAPERSIZE_A4
    ws.page_setup.orientation = 'portrait'
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True


def build_workbook(cycle, groups):
    """groups: قايمة (نجع، استحقاقات). كل نجع في شيت"""
    wb = Workbook()
    wb.remove(wb.active)
    for village, enrollments in groups:
        fill_sheet(wb.create_sheet(sheet_name(village.name)), cycle, village, enrollments)
    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()