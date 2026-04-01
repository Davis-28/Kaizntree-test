from django.db import models
from django.contrib.auth.models import User


class UnitChoice(models.TextChoices):
    KG = "kg", "Kilogram"
    G = "g", "Gram"
    L = "L", "Liter"
    ML = "mL", "Milliliter"
    UNIT = "unit", "Unit"


class Product(models.Model):
    """
    Core product entity. Scoped per user for multi-tenant isolation.
    SKU must be unique per user (not globally), allowing different users to have the same SKU.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="products")
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    sku = models.CharField(max_length=100, verbose_name="SKU/Code")
    unit = models.CharField(max_length=10, choices=UnitChoice.choices, default=UnitChoice.UNIT)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "products"
        ordering = ["-created_at"]
        unique_together = [("user", "sku")]
        verbose_name = "Product"
        verbose_name_plural = "Products"

    def __str__(self):
        return f"{self.name} ({self.sku})"
