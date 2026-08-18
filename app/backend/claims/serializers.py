"""
Serializers for ElderCare Housing System claims app.
"""
from rest_framework import serializers

from .models import FacilityClaim


class FacilityClaimSerializer(serializers.ModelSerializer):
    """Full claim serializer with staff and facility details."""

    staff = serializers.PrimaryKeyRelatedField(read_only=True)
    staff_email = serializers.EmailField(source='staff.email', read_only=True)
    facility_name = serializers.CharField(source='facility.name', read_only=True)
    officialEmail = serializers.EmailField(source='official_email', read_only=True)
    claimStatus = serializers.CharField(source='claim_status', read_only=True)
    dateTime = serializers.DateTimeField(source='date_time', read_only=True)

    class Meta:
        model = FacilityClaim
        fields = [
            'id',
            'staff',
            'staff_email',
            'facility',
            'facility_name',
            'position',
            'officialEmail',
            'claimStatus',
            'dateTime',
        ]
        read_only_fields = ['id', 'staff', 'facility', 'position']


class ClaimCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a claim."""

    officialEmail = serializers.EmailField(source='official_email')

    class Meta:
        model = FacilityClaim
        fields = ['facility', 'position', 'officialEmail']

    def validate(self, attrs):
        from facilities.models import FacilityProfile

        user = self.context['request'].user
        if FacilityClaim.objects.filter(
            staff=user, claim_status='approved'
        ).exists():
            raise serializers.ValidationError(
                {'facility': 'You already have an approved facility claim. '
                 'A staff member can only manage one facility.'}
            )
        if FacilityClaim.objects.filter(
            staff=user, claim_status='pending'
        ).exists():
            raise serializers.ValidationError(
                {'facility': 'You already have a pending claim. '
                 'Wait for it to be reviewed before submitting another.'}
            )
        facility = attrs.get('facility')
        if facility:
            profile = FacilityProfile.objects.filter(facility=facility).first()
            if profile and profile.claimed_by is not None:
                raise serializers.ValidationError(
                    {'facility': 'This facility is already managed by another staff member.'}
                )
        return attrs


class ClaimVerificationSerializer(serializers.ModelSerializer):
    """Serializer for admin to verify (approve/reject) a claim."""

    claimStatus = serializers.ChoiceField(
        source='claim_status',
        choices=['approved', 'rejected'],
    )

    class Meta:
        model = FacilityClaim
        fields = ['claimStatus']
