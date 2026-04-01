# F&B CPG Inventory Manager

A full-stack inventory management system for **Food & Beverages / CPG companies** built with Django REST Framework + React + TypeScript.

---

##  Architecture Overview

```
fbcpg/
├── backend/               # Django + DRF
│   ├── apps/
│   │   ├── authentication/   # JWT auth, register, login, /me
│   │   ├── products/         # Product CRUD
│   │   ├── inventory/        # Stock management + FIFO deduction
│   │   ├── orders/           # PurchaseOrder + SalesOrder + services
│   │   └── dashboard/        # Financial aggregations
│   ├── config/               # Settings, URLs, WSGI
│   └── tests/                # Pytest test suite
└── frontend/              # React + TypeScript
    └── src/
        ├── api/              # Axios client + typed API functions
        ├── components/       # Layout (AppShell, ProtectedRoute) + UI (StatCard)
        ├── hooks/            # useAuth context
        ├── pages/            # Login, Dashboard, Products, PO, SO, Stocks
        ├── types/            # Shared TypeScript interfaces
        └── utils/            # Formatters, query keys
```

### Key Design Decisions

| Decision | Rationale |
|---|---|
| **Service layer** (`services.py`) | Keeps views/serializers thin. All business logic (FIFO deduction, atomic PO+Stock creation) lives in services, making it easy to test and reuse. |
| **Atomic transactions** | `PurchaseOrderService.create` and `SalesOrderService.create` wrap DB writes in `@transaction.atomic` — if stock deduction fails, the order is never saved. |
| **FIFO stock deduction** | Oldest stock batches consumed first, matching real-world inventory accounting. |
| **Multi-tenant isolation** | Every queryset filters by `user=request.user`. Users can never access other users' data. |
| **Immutable orders** | Purchase/Sales orders expose only Create + List/Retrieve. Edits aren't allowed since they'd require reversing stock mutations (handled via a new compensating order instead). |
| **TanStack Query** | Server state management with automatic cache invalidation. After creating a PO or SO, the dashboard, stock, and product queries are all invalidated simultaneously. |
| **Mantine + Tailwind** | Mantine handles complex components (forms, tables, modals); Tailwind provides utility-first overrides. `preflight: false` prevents Tailwind from interfering with Mantine's base styles. |

---

##  Quick Start

### Prerequisites
- Docker + Docker Compose

### Run with Docker

```bash
git clone <repo>
cd fbcpg
docker-compose up --build
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/
- **API Docs (Swagger)**: http://localhost:8000/api/docs/

### Local Development (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # Edit DB settings if needed
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev     # http://localhost:3000
```

---

##  Running Tests

```bash
cd backend
pip install -r requirements.txt
pytest tests/ -v
```

Expected output: **~20 passing tests** covering:
- FIFO stock deduction logic
- Atomic order creation
- Financial calculations (profit, margin %)
- Validation (insufficient stock, duplicate SKU)
- API endpoints (auth, products, orders, dashboard)

---

##  API Reference

All endpoints require `Authorization: Bearer <access_token>` except auth.

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Create account |
| POST | `/api/auth/login/` | Login → returns `access` + `refresh` tokens |
| POST | `/api/auth/refresh/` | Refresh access token |
| GET  | `/api/auth/me/` | Current user info |

### Products

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/products/` | List products (supports `?search=`, `?unit=`) |
| POST   | `/api/products/` | Create product |
| GET    | `/api/products/{id}/` | Retrieve product |
| PATCH  | `/api/products/{id}/` | Update product |
| DELETE | `/api/products/{id}/` | Delete product |

### Stocks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/stocks/` | List stock entries (supports `?product=`) |
| POST | `/api/stocks/` | Create manual stock entry |

### Purchase Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/purchase-orders/` | List POs |
| POST | `/api/purchase-orders/` | Create PO → auto-adds stock |
| GET  | `/api/purchase-orders/{id}/` | Retrieve PO |

### Sales Orders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/sales-orders/` | List SOs |
| POST | `/api/sales-orders/` | Create SO → auto-deducts stock (FIFO) |
| GET  | `/api/sales-orders/{id}/` | Retrieve SO |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/` | Aggregate financials (cost, revenue, profit, margin) |
| GET | `/api/dashboard/products/` | Per-product breakdown |
