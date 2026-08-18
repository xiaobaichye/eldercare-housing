from django.db import models
from django.conf import settings


class FacilityClaim(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    staff = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='claims')
    facility = models.ForeignKey('facilities.Facility', on_delete=models.CASCADE, related_name='claims')
    position = models.CharField(max_length=100)
    official_email = models.EmailField()
    claim_status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    date_time = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Claim by {self.staff.email} for {self.facility.name} ({self.claim_status})"
