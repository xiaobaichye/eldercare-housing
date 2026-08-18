from django.contrib import admin
from .models import Facility, FacilityProfile, CapacityInfo, RoomPricing

admin.site.register(Facility)
admin.site.register(FacilityProfile)
admin.site.register(CapacityInfo)
admin.site.register(RoomPricing)
