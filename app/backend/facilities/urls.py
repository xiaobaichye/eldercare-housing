"""
URL configuration for facilities app.
"""
from django.urls import path

from . import views

urlpatterns = [
    path('', views.FacilityListView.as_view(), name='facility-list'),
    path('options/', views.FacilityOptionsView.as_view(), name='facility-options'),
    path('<int:pk>/', views.FacilityDetailView.as_view(), name='facility-detail'),
    path('profile/me/', views.StaffFacilityProfileView.as_view(), name='staff-facility-profile'),
    path('profile/update/', views.FacilityProfileUpdateView.as_view(), name='facility-profile-update'),
    path('capacity/update/', views.CapacityInfoUpdateView.as_view(), name='capacity-info-update'),
    path('room-pricing/', views.RoomPricingManageView.as_view(), name='room-pricing-manage'),
]
