from django.db import models


class Facility(models.Model):
    facility_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    address = models.TextField()
    facility_type = models.CharField(max_length=100, blank=True, default='')
    level_of_care = models.CharField(max_length=100, blank=True, default='')
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)

    source = models.CharField(max_length=50, blank=True, default='')
    source_record_id = models.CharField(max_length=255, null=True, blank=True, unique=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'facilities'

    def __str__(self):
        return self.name


class FacilityProfile(models.Model):
    facility = models.OneToOneField(Facility, on_delete=models.CASCADE, related_name='profile')
    claimed_by = models.ForeignKey(
        'accounts.Staff', on_delete=models.SET_NULL, null=True, blank=True, related_name='claimed_facilities'
    )
    description = models.TextField(blank=True, default='')
    contact_no = models.CharField(max_length=20, blank=True, default='')
    contact_email = models.EmailField(blank=True, default='')
    last_updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile: {self.facility.name}"


class CapacityInfo(models.Model):
    facility_profile = models.OneToOneField(FacilityProfile, on_delete=models.CASCADE, related_name='capacity_info')
    total_beds = models.IntegerField(default=0)
    available_beds = models.IntegerField(default=0)
    vacancy_status = models.CharField(max_length=20, default='available')

    def __str__(self):
        return f"Capacity: {self.facility_profile.facility.name}"


class RoomPricing(models.Model):
    facility_profile = models.ForeignKey(FacilityProfile, on_delete=models.CASCADE, related_name='room_pricing')
    room_type = models.CharField(max_length=100)
    min_monthly = models.DecimalField(max_digits=10, decimal_places=2)
    max_monthly = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.room_type} @ {self.facility_profile.facility.name}"
