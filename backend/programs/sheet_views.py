from django.db import transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from accounts.models import Village
from .models import Cycle, CycleMember, Enrollment
from .permissions import IsProgramAdmin, managed_programs
from .sheets import build_workbook

XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'


def my_cycle(request, pk):
    return get_object_or_404(Cycle.objects.select_related('program'), pk=pk,
                             program__in=managed_programs(request.user))


@api_view(['GET'])
@permission_classes([IsProgramAdmin])
def sheet(request, pk):
    """كشف Excel جاهز للطباعة. ?village=ID لنجع واحد، ومن غيرها كل النجوع"""
    cycle = my_cycle(request, pk)
    members = (CycleMember.objects.filter(cycle=cycle)
               .select_related('enrollment__beneficiary__village')
               .order_by('enrollment__beneficiary__full_name'))

    village_id = request.query_params.get('village', '')
    villages = Village.objects.filter(beneficiaries__enrollments__cycles__cycle=cycle).distinct()
    if village_id:
        if not village_id.isdigit():
            raise ValidationError({'village': 'غير صحيح'})
        villages = villages.filter(pk=village_id)

    groups = [(v, [m.enrollment for m in members if m.enrollment.beneficiary.village_id == v.id])
              for v in villages.order_by('name')]
    if not groups:
        raise ValidationError({'error': 'مفيش أسماء في القايمة دي'})

    response = HttpResponse(build_workbook(cycle, groups), content_type=XLSX)
    response['Content-Disposition'] = f'attachment; filename="sheet-{cycle.id}.xlsx"'
    return response


@api_view(['GET', 'POST'])
@permission_classes([IsProgramAdmin])
@transaction.atomic
def members(request, pk):
    """قايمة الدورة: عرض، وإضافة شخص"""
    cycle = my_cycle(request, pk)

    if request.method == 'POST':
        enrollment_id = str(request.data.get('enrollment', ''))
        if not enrollment_id.isdigit():
            raise ValidationError({'enrollment': 'مطلوب'})
        enrollment = get_object_or_404(Enrollment, pk=enrollment_id, program=cycle.program,
                                       is_active=True, beneficiary__status='active')
        _, created = CycleMember.objects.get_or_create(cycle=cycle, enrollment=enrollment)
        return Response({'added': created}, status=201 if created else 200)

    rows = CycleMember.objects.filter(cycle=cycle).select_related('enrollment__beneficiary__village')
    village = request.query_params.get('village', '')
    if village.isdigit():
        rows = rows.filter(enrollment__beneficiary__village_id=village)
    data = [{'enrollment': m.enrollment_id, 'name': m.enrollment.beneficiary.full_name,
             'village': m.enrollment.beneficiary.village.name,
             'phone': m.enrollment.beneficiary.phone,
             'received': m.enrollment.disbursements.filter(
                 period=f'cycle-{cycle.id}', cancelled=False).exists()}
            for m in rows.order_by('enrollment__beneficiary__full_name')]
    return Response({'count': len(data), 'results': data})


@api_view(['DELETE'])
@permission_classes([IsProgramAdmin])
@transaction.atomic
def remove_member(request, pk, enrollment_id):
    """شيل شخص من قايمة الدورة. الاستحقاق والملف نفسهم مبيتمسحوش"""
    cycle = my_cycle(request, pk)
    member = get_object_or_404(CycleMember, cycle=cycle, enrollment_id=enrollment_id)
    if member.enrollment.disbursements.filter(period=f'cycle-{cycle.id}', cancelled=False).exists():
        raise ValidationError({'error': 'الشخص ده استلم بالفعل. الغي الصرف الأول'})
    member.delete()
    return Response(status=204)