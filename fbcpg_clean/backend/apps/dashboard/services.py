from decimal import Decimal
from django.db.models import Sum
from django.contrib.auth.models import User

from apps.orders.models import PurchaseOrder, SalesOrder
from apps.products.models import Product
from apps.inventory.services import StockService


def _safe_margin(profit: Decimal, cost: Decimal) -> Decimal:
    """Return margin percentage. Returns 0 when cost is zero to avoid division error."""
    if cost == 0:
        return Decimal("0")
    return (profit / cost * 100).quantize(Decimal("0.01"))


class DashboardService:
    """
    All financial aggregation lives here. No business logic in views or serializers.
    Formula:
        profit = revenue - cost
        margin = (profit / cost) * 100
    """

    @staticmethod
    def get_summary(user: User) -> dict:
        po_agg = PurchaseOrder.objects.filter(user=user).aggregate(total_cost=Sum("total_cost"))
        so_agg = SalesOrder.objects.filter(user=user).aggregate(total_revenue=Sum("revenue"))

        total_cost = po_agg["total_cost"] or Decimal("0")
        total_revenue = so_agg["total_revenue"] or Decimal("0")
        profit = total_revenue - total_cost
        margin = _safe_margin(profit, total_cost)

        return {
            "total_cost": total_cost,
            "total_revenue": total_revenue,
            "profit": profit,
            "margin_pct": margin,
        }

    @staticmethod
    def get_per_product(user: User) -> list[dict]:
        products = Product.objects.filter(user=user)
        result = []

        for product in products:
            po_agg = PurchaseOrder.objects.filter(user=user, product=product).aggregate(
                total_cost=Sum("total_cost"),
                total_units_purchased=Sum("quantity"),
            )
            so_agg = SalesOrder.objects.filter(user=user, product=product).aggregate(
                total_revenue=Sum("revenue"),
                total_units_sold=Sum("quantity"),
            )

            cost = po_agg["total_cost"] or Decimal("0")
            revenue = so_agg["total_revenue"] or Decimal("0")
            profit = revenue - cost
            margin = _safe_margin(profit, cost)
            current_stock = StockService.get_total_stock(product)

            result.append({
                "product_id": product.id,
                "product_name": product.name,
                "product_sku": product.sku,
                "product_unit": product.unit,
                "total_cost": cost,
                "total_revenue": revenue,
                "profit": profit,
                "margin_pct": margin,
                "units_purchased": po_agg["total_units_purchased"] or Decimal("0"),
                "units_sold": so_agg["total_units_sold"] or Decimal("0"),
                "current_stock": current_stock,
            })

        return result
