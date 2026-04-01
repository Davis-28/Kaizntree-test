from django.contrib import admin
from django.urls import path, include
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/auth/", include("apps.authentication.urls")),
    path("api/products/", include("apps.products.urls")),
    path("api/stocks/", include("apps.inventory.urls")),
    path("api/purchase-orders/", include("apps.orders.purchase_urls")),
    path("api/sales-orders/", include("apps.orders.sales_urls")),
    path("api/dashboard/", include("apps.dashboard.urls")),
]
