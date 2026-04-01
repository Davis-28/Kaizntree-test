from rest_framework import serializers
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    current_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ("id", "name", "description", "sku", "unit", "current_stock", "created_at", "updated_at")
        read_only_fields = ("id", "created_at", "updated_at")

    def get_current_stock(self, obj) -> float:
        """Aggregate total available stock quantity for this product."""
        stocks = obj.stocks.all()
        return sum(s.quantity for s in stocks)

    def validate_sku(self, value: str) -> str:
        user = self.context["request"].user
        qs = Product.objects.filter(user=user, sku=value)
        # Exclude current instance on updates
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A product with this SKU already exists.")
        return value

    def create(self, validated_data):
        validated_data["user"] = self.context["request"].user
        return super().create(validated_data)
