from django.urls import path
from .views import DashboardSummaryView, DashboardPerProductView

urlpatterns = [
    path("", DashboardSummaryView.as_view(), name="dashboard-summary"),
    path("products/", DashboardPerProductView.as_view(), name="dashboard-products"),
]
