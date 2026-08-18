from django.db import transaction
from rest_framework import status
from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import FacilityClaim
from .serializers import FacilityClaimSerializer, ClaimCreateSerializer, ClaimVerificationSerializer

class ClaimListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = FacilityClaimSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return FacilityClaim.objects.all().select_related('staff', 'facility').order_by('-date_time')
        return FacilityClaim.objects.filter(staff=user).select_related('facility').order_by('-date_time')

class ClaimCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != 'staff':
            raise PermissionDenied("Only staff members can submit facility claims.")
        serializer = ClaimCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        claim = serializer.save(staff=request.user)
        claim = FacilityClaim.objects.select_related('staff', 'facility').get(pk=claim.pk)
        return Response(FacilityClaimSerializer(claim).data, status=status.HTTP_201_CREATED)

class ClaimVerifyView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        if request.user.role != 'admin':
            raise PermissionDenied("Only admins can verify claims.")
        try:
            claim = FacilityClaim.objects.select_related('staff', 'facility').get(pk=pk)
        except FacilityClaim.DoesNotExist:
            return Response({'detail': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)
        if claim.claim_status != 'pending':
            return Response(
                {'detail': 'This claim has already been processed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = ClaimVerificationSerializer(claim, data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data.get('claim_status')
        if new_status == 'approved':
            from facilities.models import FacilityProfile
            staff_obj = getattr(claim.staff, 'staff_profile', None)
            if not staff_obj:
                return Response(
                    {'detail': 'Staff profile not found for this user.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            with transaction.atomic():
                profile, _ = FacilityProfile.objects.select_for_update().get_or_create(
                    facility=claim.facility,
                )
                if profile.claimed_by is not None:
                    return Response(
                        {'detail': 'This facility is already claimed by another staff member.'},
                        status=status.HTTP_409_CONFLICT,
                    )
                serializer.save()
                profile.claimed_by = staff_obj
                profile.save()
        else:
            serializer.save()
        claim.refresh_from_db()
        return Response(FacilityClaimSerializer(claim).data)
