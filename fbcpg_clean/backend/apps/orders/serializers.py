from rest_framework import serializers
from .models import PurchaseOrder, SalesOrder
from .services import PurchaseOrderService, SalesOrderService


class PurchaseOrderSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)

    class Meta:
        model = PurchaseOrder
        fields = (
            "id", "product", "product_name", "product_sku",
            "quantity", "total_cost", "cost_per_unit", "notes",
            "created_at", "updated_at",
        )
        read_only_fields = ("id", "cost_per_unit", "created_at", "updated_at")

    def validate_product(self, product):
        if product.user != self.context["request"].user:
            raise serializers.ValidationError("Product not found.")
        return product

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_total_cost(self, value):
        if value < 0:
            raise serializers.ValidationError("Total cost cannot be negative.")
        return value

    def create(self, validated_data):
        return PurchaseOrderService.create(
            user=self.context["request"].user,
            **validated_data,
        )


class SalesOrderSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_sku = serializers.CharField(source="product.sku", read_only=True)

    class Meta:
        model = SalesOrder
        fields = (
            "id", "product", "product_name", "product_sku",
            "quantity", "price_per_unit", "revenue", "notes",
            "created_at", "updated_at",
        )
        read_only_fields = ("id", "revenue", "created_at", "updated_at")

    def validate_product(self, product):
        if product.user != self.context["request"].user:
            raise serializers.ValidationError("Product not found.")
        return product

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than zero.")
        return value

    def validate_price_per_unit(self, value):
        if value < 0:
            raise serializers.ValidationError("Price per unit cannot be negative.")
        return value

    def create(self, validated_data):
        try:
            return SalesOrderService.create(
                user=self.context["request"].user,
                **validated_data,
            )
        except ValueError as e:
            raise serializers.ValidationError({"quantity": str(e)})
