from rest_framework import serializers
from .models import Stock
from .services import StockService


class StockSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)
    product_unit = serializers.CharField(source="product.unit", read_only=True)

    class Meta:
        model = Stock
        fields = (
            "id", "product", "product_name", "product_sku", "product_unit",
            "quantity", "source", "purchase_order", "created_at", "updated_at",
        )
        read_only_fields = ("id", "source", "purchase_order", "created_at", "updated_at")

    def validate_product(self, product):
        if product.user != self.context["request"].user:
            raise serializers.ValidationError("Product not found.")
        return product

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def create(self, validated_data):
        return StockService.create_manual_stock(
            product=validated_data["product"],
            quantity=validated_data["quantity"],
        )
