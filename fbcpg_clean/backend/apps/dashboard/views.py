from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions

from .services import DashboardService


class DashboardSummaryView(APIView):
    """Return aggregate financial metrics for the authenticated user."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        data = DashboardService.get_summary(request.user)
        return Response({
            "total_cost": str(data["total_cost"]),
            "total_revenue": str(data["total_revenue"]),
            "profit": str(data["profit"]),
            "margin_pct": str(data["margin_pct"]),
        })


class DashboardPerProductView(APIView):
    """Return per-product financial breakdown for the authenticated user."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        rows = DashboardService.get_per_product(request.user)
        serialized = [
            {
                "product_id": r["product_id"],
                "product_name": r["product_name"],
                "product_sku": r["product_sku"],
                "product_unit": r["product_unit"],
                "total_cost": str(r["total_cost"]),
                "total_revenue": str(r["total_revenue"]),
                "profit": str(r["profit"]),
                "margin_pct": str(r["margin_pct"]),
                "units_purchased": str(r["units_purchased"]),
                "units_sold": str(r["units_sold"]),
                "current_stock": str(r["current_stock"]),
            }
            for r in rows
        ]
        return Response(serialized)
