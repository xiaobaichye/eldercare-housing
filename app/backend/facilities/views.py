"""
DRF views for ElderCare Housing System facilities app.
"""
from django.db.models import Avg
from rest_framework.generics import ListAPIView, RetrieveAPIView, UpdateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
import django_filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from .constants import FACILITY_TYPES, LEVELS_OF_CARE
from .models import CapacityInfo, Facility, FacilityProfile, RoomPricing
from .serializers import (
    CapacityInfoUpdateSerializer,
    FacilityDetailSerializer,
    FacilityListSerializer,
    FacilityProfileSerializer,
    FacilityProfileUpdateSerializer,
    RoomPricingSerializer,
    RoomPricingUpdateSerializer,
)


class FacilityFilter(django_filters.FilterSet):
    facilityType = django_filters.CharFilter(field_name='facility_type')
    levelOfCare = django_filters.CharFilter(field_name='level_of_care')
    minPrice = django_filters.NumberFilter(method='filter_min_price')
    maxPrice = django_filters.NumberFilter(method='filter_max_price')

    class Meta:
        model = Facility
        fields = ['facilityType', 'levelOfCare', 'minPrice', 'maxPrice']

    def filter_min_price(self, queryset, name, value):
        return queryset.filter(profile__room_pricing__max_monthly__gte=value).distinct()

    def filter_max_price(self, queryset, name, value):
        return queryset.filter(profile__room_pricing__min_monthly__lte=value).distinct()


class FacilityOptionsView(APIView):
    """Return distinct facility types and levels of care for filter dropdowns."""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'facilityTypes': FACILITY_TYPES,
            'levelsOfCare': LEVELS_OF_CARE,
        })


class FacilityListView(ListAPIView):
    """List facilities with search, filter, and ordering."""

    permission_classes = [AllowAny]
    serializer_class = FacilityListSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = FacilityFilter
    search_fields = ['name', 'address']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']

    def get_queryset(self):
        return Facility.objects.annotate(
            average_rating=Avg('reviews__rating')
        )


class FacilityDetailView(RetrieveAPIView):
    """Retrieve a single facility by pk."""

    permission_classes = [AllowAny]
    serializer_class = FacilityDetailSerializer

    def get_queryset(self):
        return Facility.objects.select_related('profile__capacity_info').prefetch_related(
            'profile__room_pricing'
        )


def _get_staff_profile(user):
    """Return the FacilityProfile claimed by this staff user, or raise."""
    staff = getattr(user, 'staff_profile', None)
    if not staff:
        raise PermissionDenied("Staff access required.")
    profile = FacilityProfile.objects.filter(claimed_by=staff).first()
    if not profile:
        raise PermissionDenied("You do not have a claimed facility profile.")
    return profile


class StaffFacilityProfileView(APIView):
    """GET endpoint for staff to retrieve their claimed facility profile."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = _get_staff_profile(request.user)
        profile = FacilityProfile.objects.filter(pk=profile.pk).select_related(
            'facility', 'capacity_info'
        ).prefetch_related('room_pricing').first()
        data = FacilityProfileSerializer(profile).data
        data['facility_name'] = profile.facility.name
        data['facility_address'] = profile.facility.address
        data['facilityType'] = profile.facility.facility_type
        data['levelOfCare'] = profile.facility.level_of_care
        return Response(data)


class FacilityProfileUpdateView(UpdateAPIView):
    """Staff can update their claimed facility profile."""

    permission_classes = [IsAuthenticated]
    serializer_class = FacilityProfileUpdateSerializer

    def get_object(self):
        return _get_staff_profile(self.request.user)


class CapacityInfoUpdateView(UpdateAPIView):
    """Staff can update capacity info for their claimed facility."""

    permission_classes = [IsAuthenticated]
    serializer_class = CapacityInfoUpdateSerializer

    def get_object(self):
        profile = _get_staff_profile(self.request.user)
        capacity, _ = CapacityInfo.objects.get_or_create(
            facility_profile=profile,
            defaults={'total_beds': 0, 'available_beds': 0},
        )
        return capacity


class RoomPricingManageView(APIView):
    """Staff can bulk-manage room pricing for their claimed facility.

    Accepts a JSON array of room pricing objects. Each object can be:
    - New (no id): creates a new row
    - Existing (has id): updates that row
    Any existing rows NOT included in the array are deleted.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = _get_staff_profile(request.user)
        rooms = profile.room_pricing.all().order_by('id')
        return Response(RoomPricingSerializer(rooms, many=True).data)

    def put(self, request):
        profile = _get_staff_profile(request.user)

        if not isinstance(request.data, list):
            return Response(
                {'detail': 'Expected a list of room pricing objects.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Validate all rows first
        errors = []
        for i, item in enumerate(request.data):
            serializer = RoomPricingUpdateSerializer(data=item)
            if not serializer.is_valid():
                errors.append({f'row {i + 1}': serializer.errors})
        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        # Determine which existing IDs to keep
        existing_ids = set(profile.room_pricing.values_list('id', flat=True))
        submitted_ids = {item['id'] for item in request.data if 'id' in item}

        # Delete rows not in the submission
        to_delete = existing_ids - submitted_ids
        if to_delete:
            RoomPricing.objects.filter(id__in=to_delete, facility_profile=profile).delete()

        # Create or update
        result = []
        for item in request.data:
            serializer = RoomPricingUpdateSerializer(data=item)
            serializer.is_valid(raise_exception=True)
            vd = serializer.validated_data

            row_id = item.get('id')
            if row_id and row_id in existing_ids:
                room = RoomPricing.objects.get(id=row_id, facility_profile=profile)
                room.room_type = vd['room_type']
                room.min_monthly = vd['min_monthly']
                room.max_monthly = vd['max_monthly']
                room.save()
            else:
                room = RoomPricing.objects.create(
                    facility_profile=profile,
                    room_type=vd['room_type'],
                    min_monthly=vd['min_monthly'],
                    max_monthly=vd['max_monthly'],
                )
            result.append(room)

        return Response(RoomPricingSerializer(result, many=True).data)
