from django.db import transaction
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.exceptions import ValidationError
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle

from accounts.models import Village
from .models import Beneficiary, AidRequest, RequestLog, DataUpdateRequest, ChangeLog
from .permissions import allowed_villages, CanManageData, CanReviewRequests
from .serializers import (
    VillageSerializer, BeneficiarySerializer, PersonDataSerializer, ApplySerializer,
    MyRequestSerializer, AidRequestSerializer, DataUpdateSerializer,
)

FIELDS = ['full_name', 'national_id', 'national_id_partial', 'phone', 'village_id', 'address',
          'household_type', 'members_count', 'status', 'status_reason']


class Pages(PageNumberPagination):
    page_size = 25
    page_size_query_param = 'page_size'
    max_page_size = 100


class FormThrottle(UserRateThrottle):
    rate = '10/hour'


def snapshot(obj):
    return {f: getattr(obj, f) for f in FIELDS}


# ══════════ للناس ══════════

@api_view(['GET'])
@permission_classes([AllowAny])
def villages(request):
    return Response(VillageSerializer(Village.objects.all(), many=True).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([FormThrottle])
@transaction.atomic
def apply(request):
    form = ApplySerializer(data=request.data)
    form.is_valid(raise_exception=True)
    data = dict(form.validated_data)
    aid_type = data.pop('aid_type')
    description = data.pop('description')
    document = data.pop('document', None)

    person = Beneficiary.objects.filter(national_id=data['national_id']).first()
    if not person:
        linked = Beneficiary.objects.filter(user=request.user).exists()
        person = Beneficiary.objects.create(
            **data, source='website', status='inactive',
            status_reason='في انتظار مراجعة الطلب',
            user=None if linked else request.user)

    if person.requests.filter(aid_type=aid_type, status__in=AidRequest.OPEN).exists():
        raise ValidationError({'error': 'فيه طلب من نفس النوع لسه تحت المراجعة'})

    written = {**data, 'village': data['village'].name}
    aid = AidRequest.objects.create(
        beneficiary=person, submitted_by=request.user, aid_type=aid_type,
        description=description, document=document or '', submitted_data=written)
    return Response({'request_id': aid.id, 'message': 'تم استلام طلبك'}, status=201)


class MyRequests(generics.ListAPIView):
    serializer_class = MyRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return AidRequest.objects.filter(submitted_by=self.request.user)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@throttle_classes([FormThrottle])
def self_update(request):
    """الشخص يحدث بياناته، ومتتطبقش غير بعد المراجعة"""
    form = PersonDataSerializer(data=request.data)
    form.is_valid(raise_exception=True)
    data = dict(form.validated_data)
    nid = data['national_id']

    person = Beneficiary.objects.filter(national_id=nid).first()
    if not person:
        matches = [b for b in Beneficiary.objects.filter(
            phone=data['phone'], national_id__isnull=True)
            if b.national_id_partial and nid.endswith(b.national_id_partial)]
        person = matches[0] if len(matches) == 1 else None

    if person:
        data['village'] = data['village'].id
        DataUpdateRequest.objects.create(beneficiary=person, data=data, submitted_by=request.user)

    # نفس الرد دايماً عشان محدش يعرف مين مسجل
    return Response({'message': 'تم استلام البيانات. لو مسمعتش رد، راجع مسؤول النجع'})


# ══════════ مسؤول البيانات ══════════

class BeneficiaryList(generics.ListCreateAPIView):
    serializer_class = BeneficiarySerializer
    permission_classes = [CanManageData]
    pagination_class = Pages

    def get_queryset(self):
        qs = Beneficiary.objects.select_related('village').filter(
            village__in=allowed_villages(self.request.user))
        p = self.request.query_params
        if p.get('village', '').isdigit():
            qs = qs.filter(village_id=p['village'])
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('needs_update') in ['true', 'false']:
            qs = qs.filter(needs_update=p['needs_update'] == 'true')
        if p.get('search'):
            s = p['search']
            qs = qs.filter(Q(full_name__icontains=s) | Q(phone__icontains=s) |
                           Q(national_id__endswith=s) | Q(national_id_partial__endswith=s))
        return qs

    def perform_create(self, serializer):
        if serializer.validated_data['village'] not in allowed_villages(self.request.user):
            raise ValidationError({'village': 'النجع ده مش من صلاحياتك'})
        serializer.save()


class BeneficiaryDetail(generics.RetrieveUpdateAPIView):
    serializer_class = BeneficiarySerializer
    permission_classes = [CanManageData]

    def get_queryset(self):
        return Beneficiary.objects.filter(village__in=allowed_villages(self.request.user))

    def perform_update(self, serializer):
        village = serializer.validated_data.get('village')
        if village and village not in allowed_villages(self.request.user):
            raise ValidationError({'village': 'النجع ده مش من صلاحياتك'})
        old = snapshot(serializer.instance)
        obj = serializer.save()
        ChangeLog.objects.create(beneficiary=obj, old_data=old, new_data=snapshot(obj),
                                 by=self.request.user)


@api_view(['GET'])
@permission_classes([CanManageData])
def village_stats(request):
    active = Q(beneficiaries__status='active')
    rows = allowed_villages(request.user).annotate(
        total=Count('beneficiaries', filter=active),
        families=Count('beneficiaries', filter=active & Q(beneficiaries__household_type='family')),
        individuals=Count('beneficiaries', filter=active & Q(beneficiaries__household_type='individual')),
        members=Sum('beneficiaries__members_count', filter=active),
        needs_update=Count('beneficiaries', filter=active & Q(beneficiaries__needs_update=True)),
    ).order_by('name').values('id', 'name', 'total', 'families', 'individuals', 'members', 'needs_update')
    return Response(list(rows))


class UpdateList(generics.ListAPIView):
    serializer_class = DataUpdateSerializer
    permission_classes = [CanManageData]
    pagination_class = Pages

    def get_queryset(self):
        return DataUpdateRequest.objects.filter(
            status='pending', beneficiary__village__in=allowed_villages(self.request.user))


@api_view(['POST'])
@permission_classes([CanManageData])
@transaction.atomic
def review_update(request, pk):
    villages_allowed = allowed_villages(request.user)
    item = get_object_or_404(DataUpdateRequest, pk=pk, status='pending',
                             beneficiary__village__in=villages_allowed)
    action = request.data.get('action')
    if action not in ['approve', 'reject']:
        raise ValidationError({'action': 'approve أو reject'})

    if action == 'approve':
        person = item.beneficiary
        old = snapshot(person)
        form = BeneficiarySerializer(person, data=item.data, partial=True)
        form.is_valid(raise_exception=True)
        if form.validated_data['village'] not in villages_allowed:
            raise ValidationError({'village': 'النقل لنجع تاني محتاج الأدمن العام'})
        person = form.save()
        ChangeLog.objects.create(beneficiary=person, old_data=old,
                                 new_data=snapshot(person), by=request.user)

    item.status = 'approved' if action == 'approve' else 'rejected'
    item.reviewed_by = request.user
    item.save()
    return Response({'status': item.status})


# ══════════ أدمن الطلبات ══════════

class RequestList(generics.ListAPIView):
    serializer_class = AidRequestSerializer
    permission_classes = [CanReviewRequests]
    pagination_class = Pages

    def get_queryset(self):
        qs = AidRequest.objects.select_related('beneficiary__village')
        p = self.request.query_params
        if p.get('status'):
            qs = qs.filter(status=p['status'])
        if p.get('type'):
            qs = qs.filter(aid_type=p['type'])
        if p.get('village', '').isdigit():
            qs = qs.filter(beneficiary__village_id=p['village'])
        return qs


NEXT = {'new': ['reviewing', 'need_info', 'approved', 'rejected'],
        'reviewing': ['need_info', 'approved', 'rejected'],
        'need_info': ['reviewing', 'approved', 'rejected'],
        'approved': ['done']}


@api_view(['POST'])
@permission_classes([CanReviewRequests])
@transaction.atomic
def change_status(request, pk):
    aid = get_object_or_404(AidRequest.objects.select_for_update(), pk=pk)
    new = request.data.get('status')
    note = (request.data.get('note') or '').strip()

    if new not in NEXT.get(aid.status, []):
        raise ValidationError({'status': 'الانتقال ده مش مسموح'})
    if new in ['rejected', 'need_info'] and not note:
        raise ValidationError({'note': 'لازم تكتب السبب'})

    RequestLog.objects.create(request=aid, from_status=aid.status, to_status=new,
                              note=note, by=request.user)
    aid.status, aid.decision_note = new, note
    aid.save(update_fields=['status', 'decision_note'])

    person = aid.beneficiary
    if new == 'approved' and person.source == 'website' and person.status == 'inactive':
        person.status, person.status_reason = 'active', ''
        person.save()

    return Response(AidRequestSerializer(aid).data)