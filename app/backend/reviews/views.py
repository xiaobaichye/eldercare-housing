from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import Review, ReviewReport
from .serializers import (
    ReviewSerializer,
    ReviewCreateSerializer,
    ReviewReportCreateSerializer,
    ReviewReportSerializer,
)

class FacilityReviewListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        return Review.objects.filter(
            facility_id=self.kwargs['facility_id']
        ).select_related('user').order_by('-created_at')

class ReviewCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, facility_id):
        if request.user.role == 'staff':
            raise PermissionDenied("Staff members cannot submit reviews.")
        data = {**request.data, 'facility': facility_id}
        serializer = ReviewCreateSerializer(data=data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        review = serializer.save(user=request.user)
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)

class ReviewUpdateDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            review = Review.objects.get(pk=pk)
        except Review.DoesNotExist:
            return None
        if review.user != user:
            return None
        return review

    def put(self, request, pk):
        review = self.get_object(pk, request.user)
        if not review:
            return Response({'detail': 'Not found or not yours.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ReviewSerializer(review, data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def patch(self, request, pk):
        review = self.get_object(pk, request.user)
        if not review:
            return Response({'detail': 'Not found or not yours.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = ReviewSerializer(review, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        review = self.get_object(pk, request.user)
        if not review:
            return Response({'detail': 'Not found or not yours.'}, status=status.HTTP_404_NOT_FOUND)
        review.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ReviewReportCreateView(APIView):
    """Allow authenticated clients to report a review."""
    permission_classes = [IsAuthenticated]

    def post(self, request, review_id):
        try:
            review = Review.objects.get(pk=review_id)
        except Review.DoesNotExist:
            return Response({'detail': 'Review not found.'}, status=status.HTTP_404_NOT_FOUND)

        if review.user == request.user:
            return Response({'detail': 'You cannot report your own review.'}, status=status.HTTP_400_BAD_REQUEST)

        if ReviewReport.objects.filter(review=review, reporter=request.user).exists():
            return Response({'detail': 'You have already reported this review.'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = ReviewReportCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(review=review, reporter=request.user)
        return Response({'detail': 'Report submitted. An admin will review it.'}, status=status.HTTP_201_CREATED)


class ReviewReportListView(ListAPIView):
    """Admin-only view to see all pending review reports."""
    permission_classes = [IsAuthenticated]
    serializer_class = ReviewReportSerializer

    def get_queryset(self):
        if self.request.user.role != 'admin':
            raise PermissionDenied('Admin access required.')
        return ReviewReport.objects.select_related(
            'review', 'review__user', 'review__facility', 'reporter'
        ).order_by('-created_at')


class AdminDeleteReviewView(APIView):
    """Admin-only: delete a reported review and all its reports."""
    permission_classes = [IsAuthenticated]

    def delete(self, request, review_id):
        if request.user.role != 'admin':
            raise PermissionDenied('Admin access required.')
        try:
            review = Review.objects.get(pk=review_id)
        except Review.DoesNotExist:
            return Response({'detail': 'Review not found.'}, status=status.HTTP_404_NOT_FOUND)
        review.delete()
        return Response({'detail': 'Review deleted.'}, status=status.HTTP_200_OK)


class AdminDismissReportView(APIView):
    """Admin-only: dismiss a report (review stays, report is deleted)."""
    permission_classes = [IsAuthenticated]

    def delete(self, request, report_id):
        if request.user.role != 'admin':
            raise PermissionDenied('Admin access required.')
        try:
            report = ReviewReport.objects.get(pk=report_id)
        except ReviewReport.DoesNotExist:
            return Response({'detail': 'Report not found.'}, status=status.HTTP_404_NOT_FOUND)
        report.delete()
        return Response({'detail': 'Report dismissed.'}, status=status.HTTP_200_OK)
