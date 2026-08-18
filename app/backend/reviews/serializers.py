"""
Serializers for ElderCare Housing System reviews app.
"""
import re

from rest_framework import serializers

from .models import Review, ReviewReport


def strip_html_tags(value: str) -> str:
    """Remove HTML tags from user-supplied text to prevent stored XSS."""
    if not value:
        return value
    return re.sub(r'<[^>]*>', '', value).strip()


class ReviewSerializer(serializers.ModelSerializer):
    """Full review serializer with user details."""

    user = serializers.PrimaryKeyRelatedField(read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    text = serializers.CharField(max_length=2000)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)

    class Meta:
        model = Review
        fields = [
            'id', 'facility', 'user', 'user_email', 'user_username',
            'text', 'rating', 'createdAt', 'updatedAt',
        ]
        read_only_fields = ['facility', 'user', 'createdAt', 'updatedAt']

    def validate_text(self, value):
        return strip_html_tags(value)


class ReviewCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a review."""

    rating = serializers.IntegerField(min_value=1, max_value=5)
    text = serializers.CharField(max_length=2000)

    class Meta:
        model = Review
        fields = ['facility', 'text', 'rating']

    def validate_text(self, value):
        return strip_html_tags(value)

    def validate(self, attrs):
        user = self.context['request'].user
        facility = attrs.get('facility')
        if Review.objects.filter(facility=facility, user=user).exists():
            raise serializers.ValidationError(
                {'facility': 'You have already reviewed this facility.'}
            )
        return attrs


class ReviewReportCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a review report."""

    reason = serializers.ChoiceField(choices=ReviewReport.REASON_CHOICES)
    details = serializers.CharField(max_length=500, required=False, allow_blank=True)

    class Meta:
        model = ReviewReport
        fields = ['reason', 'details']

    def validate_details(self, value):
        return strip_html_tags(value)


class ReviewReportSerializer(serializers.ModelSerializer):
    """Serializer for listing review reports (admin view)."""

    reporter_email = serializers.EmailField(source='reporter.email', read_only=True)
    review_text = serializers.CharField(source='review.text', read_only=True)
    review_rating = serializers.IntegerField(source='review.rating', read_only=True)
    review_user_email = serializers.EmailField(source='review.user.email', read_only=True)
    facility_name = serializers.CharField(source='review.facility.name', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = ReviewReport
        fields = [
            'id', 'review', 'reporter_email', 'reason', 'details',
            'review_text', 'review_rating', 'review_user_email',
            'facility_name', 'createdAt',
        ]
