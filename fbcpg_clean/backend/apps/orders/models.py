from decimal import Decimal
from django.db import models
from django.contrib.auth.models import User
from apps.products.models import Product


class PurchaseOrder(models.Model):
    """
    Records a purchase (inbound stock). On creation, automatically generates
    a Stock entry via the service layer.
    cost_per_unit is computed: total_cost / quantity.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="purchase_orders")
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="purchase_orders")
    quantity = models.DecimalField(max_digits=14, decimal_places=4)
    total_cost = models.DecimalField(max_digits=14, decimal_places=2)
    cost_per_unit = models.DecimalField(max_digits=14, decimal_places=4, editable=False)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "orders"
        ordering = ["-created_at"]
        verbose_name = "Purchase Order"
        verbose_name_plural = "Purchase Orders"

    def save(self, *args, **kwargs):
        # Always recompute cost_per_unit before saving
        if self.quantity and self.quantity != 0:
            self.cost_per_unit = Decimal(str(self.total_cost)) / Decimal(str(self.quantity))
        else:
            self.cost_per_unit = Decimal("0")
        super().save(*args, **kwargs)

    def __str__(self):
        return f"PO#{self.pk} — {self.product.name} x{self.quantity}"


class SalesOrder(models.Model):
    """
    Records a sale (outbound stock). On creation, deducts stock via the service layer.
    revenue is computed: quantity * price_per_unit.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sales_orders")
    product = models.ForeignKey(Product, on_delete=models.PROTECT, related_name="sales_orders")
    quantity = models.DecimalField(max_digits=14, decimal_places=4)
    price_per_unit = models.DecimalField(max_digits=14, decimal_places=2)
    revenue = models.DecimalField(max_digits=14, decimal_places=2, editable=False)
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "orders"
        ordering = ["-created_at"]
        verbose_name = "Sales Order"
        verbose_name_plural = "Sales Orders"

    def save(self, *args, **kwargs):
        self.revenue = Decimal(str(self.quantity)) * Decimal(str(self.price_per_unit))
        super().save(*args, **kwargs)

    def __str__(self):
        return f"SO#{self.pk} — {self.product.name} x{self.quantity}"
