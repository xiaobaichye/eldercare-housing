from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Bookmark
from .serializers import BookmarkSerializer

class BookmarkListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = BookmarkSerializer

    def get_queryset(self):
        return Bookmark.objects.filter(user=self.request.user).select_related('facility').order_by('-created_at')

class BookmarkToggleView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, facility_id):
        from facilities.models import Facility
        if not Facility.objects.filter(pk=facility_id).exists():
            return Response({'detail': 'Facility not found.'}, status=status.HTTP_404_NOT_FOUND)
        bookmark, created = Bookmark.objects.get_or_create(
            user=request.user,
            facility_id=facility_id,
        )
        if not created:
            bookmark.delete()
            return Response({'status': 'removed'})
        bookmark = Bookmark.objects.select_related('facility').get(pk=bookmark.pk)
        return Response(BookmarkSerializer(bookmark).data, status=status.HTTP_201_CREATED)
