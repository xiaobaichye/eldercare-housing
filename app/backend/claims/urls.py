from django.urls import path
from . import views

urlpatterns = [
    path('', views.ClaimListView.as_view(), name='claim-list'),
    path('create/', views.ClaimCreateView.as_view(), name='claim-create'),
    path('<int:pk>/verify/', views.ClaimVerifyView.as_view(), name='claim-verify'),
]
