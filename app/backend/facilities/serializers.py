"""
DRF serializers for ElderCare Housing System facilities app.
"""
import re

from rest_framework import serializers

from .constants import FACILITY_TYPES, LEVELS_OF_CARE
from .models import CapacityInfo, Facility, FacilityProfile, RoomPricing


def strip_html_tags(value):
    """Remove HTML tags from a string to prevent stored XSS."""
    return re.sub(r'<[^>]+>', '', value)


# Singapore phone number: optional +65 prefix, then 8 digits starting with 3, 6, 8, or 9.
# Spaces, dashes, and parentheses are allowed and stripped before validation.
PHONE_RE = re.compile(r'^(?:\+?65)?[3689]\d{7}$')


def validate_phone(value):
    """Validate a Singapore phone number; returns the cleaned digits-only form."""
    if value in (None, ''):
        return value
    cleaned = re.sub(r'[\s\-()]', '', value)
    if not PHONE_RE.match(cleaned):
        raise serializers.ValidationError(
            'Enter a valid Singapore phone number (8 digits starting with 3, 6, 8, or 9; +65 prefix optional).'
        )
    return cleaned


class RoomPricingSerializer(serializers.ModelSerializer):
    roomType = serializers.CharField(source='room_type')
    minMonthly = serializers.DecimalField(source='min_monthly', max_digits=10, decimal_places=2)
    maxMonthly = serializers.DecimalField(source='max_monthly', max_digits=10, decimal_places=2)

    class Meta:
        model = RoomPricing
        fields = ['id', 'facility_profile', 'roomType', 'minMonthly', 'maxMonthly']


class CapacityInfoSerializer(serializers.ModelSerializer):
    totalBeds = serializers.IntegerField(source='total_beds')
    availableBeds = serializers.IntegerField(source='available_beds')
    vacancyStatus = serializers.ChoiceField(
        source='vacancy_status',
        choices=['available', 'limited', 'full'],
    )

    class Meta:
        model = CapacityInfo
        fields = ['id', 'facility_profile', 'totalBeds', 'availableBeds', 'vacancyStatus']


class FacilityProfileSerializer(serializers.ModelSerializer):
    capacity_info = CapacityInfoSerializer(read_only=True)
    room_pricing = RoomPricingSerializer(many=True, read_only=True)
    contactNo = serializers.CharField(source='contact_no')
    contactEmail = serializers.EmailField(source='contact_email')
    lastUpdatedAt = serializers.DateTimeField(source='last_updated_at', read_only=True)

    class Meta:
        model = FacilityProfile
        fields = [
            'id', 'facility', 'description', 'contactNo', 'contactEmail',
            'lastUpdatedAt', 'capacity_info', 'room_pricing',
        ]


class FacilityListSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source='facility_id', read_only=True)
    facilityType = serializers.CharField(source='facility_type', read_only=True)
    levelOfCare = serializers.CharField(source='level_of_care', read_only=True)
    average_rating = serializers.SerializerMethodField()

    class Meta:
        model = Facility
        fields = ['id', 'name', 'address', 'facilityType', 'levelOfCare', 'average_rating']

    def get_average_rating(self, obj):
        avg = getattr(obj, 'average_rating', None)
        if avg is not None:
            return round(avg, 2)
        return None


class FacilityDetailSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source='facility_id', read_only=True)
    facilityType = serializers.CharField(source='facility_type', read_only=True)
    levelOfCare = serializers.CharField(source='level_of_care', read_only=True)
    profile = FacilityProfileSerializer(read_only=True)

    class Meta:
        model = Facility
        fields = [
            'id', 'name', 'address', 'facilityType', 'levelOfCare',
            'latitude', 'longitude', 'created_at', 'updated_at', 'profile',
        ]


class FacilityProfileUpdateSerializer(serializers.ModelSerializer):
    contactNo = serializers.CharField(source='contact_no', required=False, allow_blank=True)
    contactEmail = serializers.EmailField(source='contact_email', required=False)
    facilityType = serializers.ChoiceField(
        source='facility.facility_type',
        choices=FACILITY_TYPES,
        required=False,
        allow_blank=True,
    )
    levelOfCare = serializers.ChoiceField(
        source='facility.level_of_care',
        choices=LEVELS_OF_CARE,
        required=False,
        allow_blank=True,
    )

    class Meta:
        model = FacilityProfile
        fields = ['description', 'contactNo', 'contactEmail', 'facilityType', 'levelOfCare']

    def validate_description(self, value):
        return strip_html_tags(value)

    def validate_contactNo(self, value):
        return validate_phone(value)
    
    def update(self, instance, validated_data):
        facility_data = validated_data.pop('facility', {})
        instance = super().update(instance, validated_data)

        if facility_data:
            facility = instance.facility
            for field, value in facility_data.items():
                setattr(facility, field, value)
            facility.save()
        
        return instance


class RoomPricingUpdateSerializer(serializers.ModelSerializer):
    """Serializer for staff to create/update room pricing entries."""

    id = serializers.IntegerField(required=False)
    roomType = serializers.CharField(source='room_type', max_length=100)
    minMonthly = serializers.DecimalField(source='min_monthly', max_digits=10, decimal_places=2, min_value=0)
    maxMonthly = serializers.DecimalField(source='max_monthly', max_digits=10, decimal_places=2, min_value=0)

    class Meta:
        model = RoomPricing
        fields = ['id', 'roomType', 'minMonthly', 'maxMonthly']

    def validate_roomType(self, value):
        return strip_html_tags(value)

    def validate(self, attrs):
        min_val = attrs.get('min_monthly', 0)
        max_val = attrs.get('max_monthly', 0)
        if max_val < min_val:
            raise serializers.ValidationError(
                {'maxMonthly': 'Maximum price cannot be less than minimum price.'}
            )
        return attrs


class CapacityInfoUpdateSerializer(serializers.ModelSerializer):
    totalBeds = serializers.IntegerField(source='total_beds', required=False, min_value=0)
    availableBeds = serializers.IntegerField(source='available_beds', required=False, min_value=0)
    vacancyStatus = serializers.ChoiceField(
        source='vacancy_status',
        choices=['available', 'limited', 'full'],
        required=False,
    )

    class Meta:
        model = CapacityInfo
        fields = ['totalBeds', 'availableBeds', 'vacancyStatus']

    def validate(self, attrs):
        total = attrs.get('total_beds', self.instance.total_beds if self.instance else 0)
        available = attrs.get('available_beds', self.instance.available_beds if self.instance else 0)
        if available > total:
            raise serializers.ValidationError(
                {'availableBeds': 'Available beds cannot exceed total beds.'}
            )
        return attrs
