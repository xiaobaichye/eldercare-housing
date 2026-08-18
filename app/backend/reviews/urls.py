from django.urls import path
from . import views

urlpatterns = [
    path('facility/<int:facility_id>/', views.FacilityReviewListView.as_view(), name='facility-reviews'),
    path('facility/<int:facility_id>/create/', views.ReviewCreateView.as_view(), name='review-create'),
    path('<int:pk>/', views.ReviewUpdateDeleteView.as_view(), name='review-update-delete'),
    path('<int:review_id>/report/', views.ReviewReportCreateView.as_view(), name='review-report'),
    path('reports/', views.ReviewReportListView.as_view(), name='review-reports-list'),
    path('<int:review_id>/admin-delete/', views.AdminDeleteReviewView.as_view(), name='admin-review-delete'),
    path('reports/<int:report_id>/dismiss/', views.AdminDismissReportView.as_view(), name='report-dismiss'),
]
