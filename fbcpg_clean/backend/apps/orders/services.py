from decimal import Decimal
from django.db import transaction
from django.contrib.auth.models import User

from apps.inventory.services import StockService
from .models import PurchaseOrder, SalesOrder


class PurchaseOrderService:
    @staticmethod
    @transaction.atomic
    def create(user: User, product, quantity: Decimal, total_cost: Decimal, notes: str = "") -> PurchaseOrder:
        """
        Create a purchase order and automatically create the corresponding stock entry.
        Wrapped in atomic transaction: either both succeed or both roll back.
        """
        po = PurchaseOrder.objects.create(
            user=user,
            product=product,
            quantity=quantity,
            total_cost=total_cost,
            notes=notes,
        )
        StockService.create_from_purchase_order(po)
        return po


class SalesOrderService:
    @staticmethod
    @transaction.atomic
    def create(user: User, product, quantity: Decimal, price_per_unit: Decimal, notes: str = "") -> SalesOrder:
        """
        Create a sales order and deduct stock using FIFO.
        Raises ValueError if stock is insufficient (caught at the view/serializer level).
        """
        StockService.deduct_stock(product, quantity)
        return SalesOrder.objects.create(
            user=user,
            product=product,
            quantity=quantity,
            price_per_unit=price_per_unit,
            notes=notes,
        )
