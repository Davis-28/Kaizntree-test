from rest_framework import viewsets, mixins, filters
from django_filters.rest_framework import DjangoFilterBackend

from .models import Stock
from .serializers import StockSerializer


class StockViewSet(
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.ListModelMixin,
    viewsets.GenericViewSet,
):
    """
    Stock entries are created (manually or via purchase orders) but never directly edited/deleted.
    Mutations happen through the orders flow to maintain audit integrity.
    """
    serializer_class = StockSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ["product", "source"]
    ordering_fields = ["created_at", "quantity"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return Stock.objects.filter(
            product__user=self.request.user
        ).select_related("product", "purchase_order")
