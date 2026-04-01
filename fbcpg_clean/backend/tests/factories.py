import factory
from django.contrib.auth.models import User
from apps.products.models import Product, UnitChoice
from apps.orders.models import PurchaseOrder, SalesOrder


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    username = factory.Sequence(lambda n: f"user{n}")
    email = factory.LazyAttribute(lambda o: f"{o.username}@example.com")
    password = factory.PostGenerationMethodCall("set_password", "testpass123")


class ProductFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Product

    user = factory.SubFactory(UserFactory)
    name = factory.Sequence(lambda n: f"Product {n}")
    description = "Test product"
    sku = factory.Sequence(lambda n: f"SKU-{n:04d}")
    unit = UnitChoice.UNIT


class PurchaseOrderFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = PurchaseOrder

    user = factory.SubFactory(UserFactory)
    product = factory.SubFactory(ProductFactory, user=factory.SelfAttribute("..user"))
    quantity = 100
    total_cost = 100


class SalesOrderFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = SalesOrder

    user = factory.SubFactory(UserFactory)
    product = factory.SubFactory(ProductFactory, user=factory.SelfAttribute("..user"))
    quantity = 50
    price_per_unit = 10
