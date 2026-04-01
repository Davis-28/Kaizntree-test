from django.contrib import admin
from .models import PurchaseOrder, SalesOrder


@admin.register(PurchaseOrder)
class PurchaseOrderAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "quantity", "total_cost", "cost_per_unit", "user", "created_at")
    list_filter = ("user",)
    readonly_fields = ("cost_per_unit",)


@admin.register(SalesOrder)
class SalesOrderAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "quantity", "price_per_unit", "revenue", "user", "created_at")
    list_filter = ("user",)
    readonly_fields = ("revenue",)
