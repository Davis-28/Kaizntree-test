from decimal import Decimal
import pytest
from django.urls import reverse
from rest_framework.test import APIClient

from apps.inventory.models import Stock
from apps.inventory.services import StockService
from apps.orders.models import PurchaseOrder, SalesOrder
from apps.orders.services import PurchaseOrderService, SalesOrderService
from apps.dashboard.services import DashboardService
from .factories import UserFactory, ProductFactory, PurchaseOrderFactory


# ─────────────────────────────────────────────
# Fixtures
# ─────────────────────────────────────────────

@pytest.fixture
def user(db):
    return UserFactory()


@pytest.fixture
def product(db, user):
    return ProductFactory(user=user)


@pytest.fixture
def api_client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


# ─────────────────────────────────────────────
# Stock Service Tests
# ─────────────────────────────────────────────

@pytest.mark.django_db
class TestStockService:
    def test_create_manual_stock(self, product):
        stock = StockService.create_manual_stock(product, Decimal("50"))
        assert stock.quantity == Decimal("50")
        assert stock.source == "manual"

    def test_get_total_stock(self, product):
        StockService.create_manual_stock(product, Decimal("30"))
        StockService.create_manual_stock(product, Decimal("20"))
        assert StockService.get_total_stock(product) == Decimal("50")

    def test_deduct_stock_fifo(self, product):
        StockService.create_manual_stock(product, Decimal("60"))
        StockService.create_manual_stock(product, Decimal("40"))
        StockService.deduct_stock(product, Decimal("70"))
        assert StockService.get_total_stock(product) == Decimal("30")

    def test_deduct_stock_insufficient_raises(self, product):
        StockService.create_manual_stock(product, Decimal("10"))
        with pytest.raises(ValueError, match="Insufficient stock"):
            StockService.deduct_stock(product, Decimal("50"))

    def test_deduct_exact_amount(self, product):
        StockService.create_manual_stock(product, Decimal("100"))
        StockService.deduct_stock(product, Decimal("100"))
        assert StockService.get_total_stock(product) == Decimal("0")


# ─────────────────────────────────────────────
# Purchase Order Service Tests
# ─────────────────────────────────────────────

@pytest.mark.django_db
class TestPurchaseOrderService:
    def test_creates_purchase_order(self, user, product):
        po = PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        assert po.pk is not None
        assert po.quantity == Decimal("100")
        assert po.total_cost == Decimal("100")

    def test_computes_cost_per_unit(self, user, product):
        po = PurchaseOrderService.create(user, product, Decimal("100"), Decimal("250"))
        assert po.cost_per_unit == Decimal("2.5")

    def test_creates_stock_automatically(self, user, product):
        PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        assert Stock.objects.filter(product=product, source="purchase_order").count() == 1
        assert StockService.get_total_stock(product) == Decimal("100")


# ─────────────────────────────────────────────
# Sales Order Service Tests
# ─────────────────────────────────────────────

@pytest.mark.django_db
class TestSalesOrderService:
    def test_creates_sales_order_and_deducts_stock(self, user, product):
        PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        so = SalesOrderService.create(user, product, Decimal("100"), Decimal("10"))
        assert so.revenue == Decimal("1000")
        assert StockService.get_total_stock(product) == Decimal("0")

    def test_computes_revenue(self, user, product):
        PurchaseOrderService.create(user, product, Decimal("200"), Decimal("200"))
        so = SalesOrderService.create(user, product, Decimal("50"), Decimal("15"))
        assert so.revenue == Decimal("750")

    def test_raises_on_insufficient_stock(self, user, product):
        with pytest.raises(ValueError):
            SalesOrderService.create(user, product, Decimal("1"), Decimal("10"))


# ─────────────────────────────────────────────
# Financial Calculation Tests
# ─────────────────────────────────────────────

@pytest.mark.django_db
class TestDashboardService:
    def test_profit_calculation(self, user, product):
        """Validate the worked example from the spec: buy 100@$100, sell 100@$1000."""
        PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        SalesOrderService.create(user, product, Decimal("100"), Decimal("10"))
        summary = DashboardService.get_summary(user)
        assert summary["total_cost"] == Decimal("100")
        assert summary["total_revenue"] == Decimal("1000")
        assert summary["profit"] == Decimal("900")
        assert summary["margin_pct"] == Decimal("900.00")

    def test_zero_cost_margin(self, user, product):
        summary = DashboardService.get_summary(user)
        assert summary["margin_pct"] == Decimal("0")

    def test_per_product_breakdown(self, user, product):
        PurchaseOrderService.create(user, product, Decimal("50"), Decimal("50"))
        SalesOrderService.create(user, product, Decimal("50"), Decimal("5"))
        rows = DashboardService.get_per_product(user)
        assert len(rows) == 1
        row = rows[0]
        assert row["profit"] == Decimal("200")


# ─────────────────────────────────────────────
# API Endpoint Tests
# ─────────────────────────────────────────────

@pytest.mark.django_db
class TestProductAPI:
    def test_create_product(self, api_client):
        url = reverse("product-list")
        data = {"name": "Olive Oil", "description": "Extra virgin", "sku": "OO-001", "unit": "L"}
        response = api_client.post(url, data)
        assert response.status_code == 201
        assert response.data["sku"] == "OO-001"

    def test_list_products_only_own(self, api_client, product):
        other_user = UserFactory()
        ProductFactory(user=other_user)
        url = reverse("product-list")
        response = api_client.get(url)
        assert response.status_code == 200
        ids = [p["id"] for p in response.data["results"]]
        assert product.id in ids
        assert len(ids) == 1

    def test_duplicate_sku_rejected(self, api_client, product):
        url = reverse("product-list")
        data = {"name": "Other", "sku": product.sku, "unit": "kg"}
        response = api_client.post(url, data)
        assert response.status_code == 400


@pytest.mark.django_db
class TestPurchaseOrderAPI:
    def test_create_purchase_order(self, api_client, product):
        url = reverse("purchase-order-list")
        data = {"product": product.id, "quantity": "100", "total_cost": "100.00"}
        response = api_client.post(url, data)
        assert response.status_code == 201
        assert response.data["cost_per_unit"] == "1.0000"


@pytest.mark.django_db
class TestSalesOrderAPI:
    def test_create_sales_order(self, api_client, user, product):
        PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        url = reverse("sales-order-list")
        data = {"product": product.id, "quantity": "100", "price_per_unit": "10.00"}
        response = api_client.post(url, data)
        assert response.status_code == 201
        assert response.data["revenue"] == "1000.00"

    def test_sales_order_insufficient_stock(self, api_client, product):
        url = reverse("sales-order-list")
        data = {"product": product.id, "quantity": "999", "price_per_unit": "10.00"}
        response = api_client.post(url, data)
        assert response.status_code == 400


@pytest.mark.django_db
class TestDashboardAPI:
    def test_summary_endpoint(self, api_client, user, product):
        PurchaseOrderService.create(user, product, Decimal("100"), Decimal("100"))
        SalesOrderService.create(user, product, Decimal("100"), Decimal("10"))
        url = reverse("dashboard-summary")
        response = api_client.get(url)
        assert response.status_code == 200
        assert response.data["profit"] == "900.00"
        assert response.data["margin_pct"] == "900.00"

    def test_unauthenticated_rejected(self):
        client = APIClient()
        url = reverse("dashboard-summary")
        response = client.get(url)
        assert response.status_code == 401
