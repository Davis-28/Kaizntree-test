from django.db import models
from apps.products.models import Product


class StockSourceChoice(models.TextChoices):
    MANUAL = "manual", "Manual Entry"
    PURCHASE_ORDER = "purchase_order", "Purchase Order"


class Stock(models.Model):
    """
    Represents a batch/lot of inventory for a given product.
    Each purchase order creates a distinct stock record; manual entries also create records.
    Quantity can decrease via sales orders (handled in the orders service layer).
    """
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="stocks")
    quantity = models.DecimalField(max_digits=14, decimal_places=4)
    source = models.CharField(
        max_length=20,
        choices=StockSourceChoice.choices,
        default=StockSourceChoice.MANUAL,
    )
    # Optional back-reference populated when created from a PO
    purchase_order = models.OneToOneField(
        "orders.PurchaseOrder",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="stock_entry",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "inventory"
        ordering = ["-created_at"]
        verbose_name = "Stock"
        verbose_name_plural = "Stocks"

    def __str__(self):
        return f"{self.product.name} — {self.quantity} {self.product.unit} ({self.source})"
