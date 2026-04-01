from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "sku", "unit", "user", "created_at")
    list_filter = ("unit", "user")
    search_fields = ("name", "sku")
