from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("products", "0001_initial"),
        ("orders", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Stock",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("quantity", models.DecimalField(decimal_places=4, max_digits=14)),
                ("source", models.CharField(
                    choices=[("manual", "Manual Entry"), ("purchase_order", "Purchase Order")],
                    default="manual",
                    max_length=20,
                )),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("product", models.ForeignKey(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name="stocks",
                    to="products.product",
                )),
                ("purchase_order", models.OneToOneField(
                    blank=True,
                    null=True,
                    on_delete=django.db.models.deletion.SET_NULL,
                    related_name="stock_entry",
                    to="orders.purchaseorder",
                )),
            ],
            options={"ordering": ["-created_at"], "verbose_name": "Stock", "verbose_name_plural": "Stocks"},
        ),
    ]
