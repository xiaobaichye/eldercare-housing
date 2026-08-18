from django.urls import path
from . import views

urlpatterns = [
    path('', views.BookmarkListView.as_view(), name='bookmark-list'),
    path('toggle/<int:facility_id>/', views.BookmarkToggleView.as_view(), name='bookmark-toggle'),
]
