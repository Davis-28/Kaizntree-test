from decimal import Decimal
from django.db import transaction

from apps.products.models import Product
from .models import Stock, StockSourceChoice


class StockService:
    """
    Centralizes all stock mutation logic.
    Using a service layer keeps views and serializers thin and testable.
    """

    @staticmethod
    def create_manual_stock(product: Product, quantity: Decimal) -> Stock:
        """Create a stock entry manually (not from a purchase order)."""
        return Stock.objects.create(
            product=product,
            quantity=quantity,
            source=StockSourceChoice.MANUAL,
        )

    @staticmethod
    def create_from_purchase_order(purchase_order) -> Stock:
        """Create a stock entry linked to a purchase order."""
        return Stock.objects.create(
            product=purchase_order.product,
            quantity=purchase_order.quantity,
            source=StockSourceChoice.PURCHASE_ORDER,
            purchase_order=purchase_order,
        )

    @staticmethod
    def get_total_stock(product: Product) -> Decimal:
        """Return the summed available quantity for a product."""
        result = Stock.objects.filter(product=product).aggregate(
            total=__import__("django.db.models", fromlist=["Sum"]).Sum("quantity")
        )
        return result["total"] or Decimal("0")

    @staticmethod
    @transaction.atomic
    def deduct_stock(product: Product, quantity: Decimal) -> None:
        """
        Deduct quantity from available stock using FIFO order (oldest first).
        Raises ValueError if insufficient stock.
        """
        available = StockService.get_total_stock(product)
        if available < quantity:
            raise ValueError(
                f"Insufficient stock for '{product.name}'. "
                f"Available: {available}, Requested: {quantity}"
            )

        remaining = quantity
        stocks = Stock.objects.filter(product=product, quantity__gt=0).order_by("created_at")

        for stock in stocks:
            if remaining <= 0:
                break
            if stock.quantity <= remaining:
                remaining -= stock.quantity
                stock.quantity = Decimal("0")
            else:
                stock.quantity -= remaining
                remaining = Decimal("0")
            stock.save(update_fields=["quantity", "updated_at"])
