from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.conf import settings


class Review(models.Model):
    facility = models.ForeignKey('facilities.Facility', on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reviews')
    text = models.TextField()
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['facility', 'user']

    def __str__(self):
        return f"Review by {self.user.email} for {self.facility.name}"


class ReviewReport(models.Model):
    REASON_CHOICES = [
        ('offensive', 'Offensive or hateful'),
        ('spam', 'Spam or misleading'),
        ('inappropriate', 'Inappropriate content'),
        ('other', 'Other'),
    ]

    review = models.ForeignKey(Review, on_delete=models.CASCADE, related_name='reports')
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='review_reports')
    reason = models.CharField(max_length=20, choices=REASON_CHOICES)
    details = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['review', 'reporter']

    def __str__(self):
        return f"Report by {self.reporter.email} on Review #{self.review.id}"
