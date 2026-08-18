"""
Serializers for ElderCare Housing System bookmarks app.
"""
from rest_framework import serializers

from .models import Bookmark


class BookmarkSerializer(serializers.ModelSerializer):
    """Bookmark serializer with user as read-only and facility details."""

    user = serializers.PrimaryKeyRelatedField(read_only=True)
    facility_name = serializers.CharField(source='facility.name', read_only=True)
    facility_address = serializers.CharField(source='facility.address', read_only=True)
    facility_type = serializers.CharField(source='facility.facility_type', read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = Bookmark
        fields = [
            'id', 'user', 'facility', 'facility_name', 'facility_address',
            'facility_type', 'createdAt',
        ]
