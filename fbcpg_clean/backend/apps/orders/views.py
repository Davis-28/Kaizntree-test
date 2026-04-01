from rest_framework import viewsets, mixins, filters
from django_filters.rest_framework import DjangoFilterBackend

from .models import PurchaseOrder, SalesOrder
from .serializers import PurchaseOrderSerializer, SalesOrderSerializer


class PurchaseOrderViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    """
    Purchase orders are immutable after creation (they affect stock).
    Users can list and retrieve their own orders.
    """
    serializer_class = PurchaseOrderSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["product"]
    ordering_fields = ["created_at", "total_cost"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return PurchaseOrder.objects.filter(
            user=self.request.user
        ).select_related("product")


class SalesOrderViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    """
    Sales orders are immutable after creation (they affect stock).
    """
    serializer_class = SalesOrderSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["product"]
    ordering_fields = ["created_at", "revenue"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return SalesOrder.objects.filter(
            user=self.request.user
        ).select_related("product")
