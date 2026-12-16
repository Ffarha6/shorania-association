from django.db import IntegrityError, transaction
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from beneficiaries.views import Pages
from .models import Cycle, CycleMember, Vendor, Enrollment, Disbursement
from .permissions import managed_programs, deliverable, IsProgramAdmin
from .serializers import (
    ProgramSerializer, CycleSerializer, VendorSerializer,
    EnrollmentSerializer, DeliverySearchSerializer,
)


def period_for(enrollment, cycle=None):
    """بترجع None لو البرنامج موسمي ومفيش دورة مفتوحة فيها الشخص ده"""
    kind = enrollment.program.kind
    if kind == 'monthly':
        return timezone.localdate().strftime('%Y-%m')
    if kind == 'once':
        return 'once'
    if cycle and cycle.is_open and cycle.members.filter(enrollment=enrollment).exists():
        return f'cycle-{cycle.id}'
    return None


def get_cycle(value):
    if value and str(value).isdigit():
        return Cycle.objects.filter(id=value).first()
    return None


# ══════════ أدمن البرنامج ══════════

class ProgramList(generics.ListAPIView):
    serializer_class = ProgramSerializer
    permission_classes = [IsProgramAdmin]

    def get_queryset(self):
        return managed_programs(self.request.user)


class VendorList(generics.ListAPIView):
    serializer_class = VendorSerializer
    permission_classes = [IsProgramAdmin]
    queryset = Vendor.objects.filter(is_active=True)


class CycleList(generics.ListCreateAPIView):
    serializer_class = CycleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # مسؤول النجع محتاج يشوف الدورة المفتوحة عشان يسلم
        user = self.request.user
        return Cycle.objects.filter(
            Q(program__in=managed_programs(user)) |
            Q(is_open=True, members__enrollment__in=deliverable(user))
        ).distinct()


class EnrollmentList(generics.ListCreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsProgramAdmin]
    pagination_class = Pages

    def get_queryset(self):
        qs = Enrollment.objects.select_related('beneficiary__village').filter(
            program__in=managed_programs(self.request.user))
        p = self.request.query_params
        if p.get('program', '').isdigit():
            qs = qs.filter(program_id=p['program'])
        if p.get('village', '').isdigit():
            qs = qs.filter(beneficiary__village_id=p['village'])
        return qs


class EnrollmentDetail(generics.RetrieveUpdateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsProgramAdmin]

    def get_queryset(self):
        return Enrollment.objects.filter(program__in=managed_programs(self.request.user))


@api_view(['POST'])
@permission_classes([IsProgramAdmin])
@transaction.atomic
def generate_list(request, pk):
    """يعمل قائمة الدورة من المستحقين الحاليين"""
    cycle = get_object_or_404(Cycle, pk=pk, is_open=True,
                              program__in=managed_programs(request.user))
    active = Enrollment.objects.filter(program=cycle.program, is_active=True,
                                       beneficiary__status='active')
    before = cycle.members.count()
    CycleMember.objects.bulk_create(
        [CycleMember(cycle=cycle, enrollment=e) for e in active], ignore_conflicts=True)
    total = cycle.members.count()
    return Response({'added': total - before, 'total': total})


@api_view(['GET'])
@permission_classes([IsProgramAdmin])
def report(request):
    """مين استلم ومين لأ لكل نجع. ?cycle=ID أو ?program=ID&month=2026-12"""
    programs = managed_programs(request.user)
    cycle = get_cycle(request.query_params.get('cycle'))

    if cycle and programs.filter(pk=cycle.program_id).exists():
        listed = Enrollment.objects.filter(cycles__cycle=cycle)
        period = f'cycle-{cycle.id}'
    else:
        program_id = request.query_params.get('program', '')
        if not program_id.isdigit():
            raise ValidationError({'error': 'ابعت cycle أو program'})
        program = get_object_or_404(programs, pk=program_id)
        if program.kind == 'seasonal':
            raise ValidationError({'error': 'البرنامج الموسمي محتاج cycle'})
        listed = Enrollment.objects.filter(program=program, is_active=True)
        month = request.query_params.get('month') or timezone.localdate().strftime('%Y-%m')
        period = 'once' if program.kind == 'once' else month

    got = Disbursement.objects.filter(period=period, cancelled=False).values('enrollment_id')
    rows = listed.values('beneficiary__village__name').order_by('beneficiary__village__name').annotate(
        total=Count('id'), received=Count('id', filter=Q(id__in=got)))
    return Response([{'village': r['beneficiary__village__name'], 'total': r['total'],
                      'received': r['received'], 'remaining': r['total'] - r['received']}
                     for r in rows])


# ══════════ الصرف ══════════

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search(request):
    q = (request.query_params.get('q') or '').strip()
    if len(q) < 3:
        raise ValidationError({'q': 'اكتب 3 حروف على الأقل'})
    cycle = get_cycle(request.query_params.get('cycle'))
    found = list(deliverable(request.user).filter(
        Q(beneficiary__full_name__icontains=q) | Q(card_code__iexact=q),
        is_active=True, beneficiary__status='active',
    ).select_related('beneficiary__village', 'program')[:20])
    periods = {e.id: period_for(e, cycle) for e in found}
    return Response(DeliverySearchSerializer(found, many=True, context={'periods': periods}).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def deliver(request):
    enrollment_id = str(request.data.get('enrollment', ''))
    if not enrollment_id.isdigit():
        raise ValidationError({'enrollment': 'مطلوب'})
    item = get_object_or_404(deliverable(request.user), pk=enrollment_id,
                             is_active=True, beneficiary__status='active')
    cycle = get_cycle(request.data.get('cycle'))
    period = period_for(item, cycle)
    if not period:
        raise ValidationError({'cycle': 'الشخص مش في قائمة دورة مفتوحة'})

    try:
        with transaction.atomic():
            row = Disbursement.objects.create(
                enrollment=item, period=period, amount=item.amount,
                cycle=cycle if item.program.kind == 'seasonal' else None,
                vendor=item.vendor if item.vendor and
                item.vendor.users.filter(pk=request.user.pk).exists() else None,
                recorded_by=request.user)
    except IntegrityError:
        raise ValidationError({'error': 'اتصرف قبل كده في الفترة دي'})

    return Response({'id': row.id, 'message': 'تم تسجيل الصرف'}, status=201)


@api_view(['POST'])
@permission_classes([IsProgramAdmin])
def cancel(request, pk):
    row = get_object_or_404(Disbursement, pk=pk, cancelled=False,
                            enrollment__program__in=managed_programs(request.user))
    reason = (request.data.get('reason') or '').strip()
    if not reason:
        raise ValidationError({'reason': 'لازم تكتب السبب'})
    row.cancelled, row.cancel_reason, row.cancelled_by = True, reason, request.user
    row.save(update_fields=['cancelled', 'cancel_reason', 'cancelled_by'])
    return Response({'message': 'تم الإلغاء'})