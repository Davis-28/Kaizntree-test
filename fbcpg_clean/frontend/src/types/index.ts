// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthTokens {
  access: string
  refresh: string
  user: User
}

// ─── Products ────────────────────────────────────────────────────────────────

export type Unit = 'kg' | 'g' | 'L' | 'mL' | 'unit'

export interface Product {
  id: number
  name: string
  description: string
  sku: string
  unit: Unit
  current_stock: string
  created_at: string
  updated_at: string
}

export interface ProductPayload {
  name: string
  description?: string
  sku: string
  unit: Unit
}

// ─── Stock ───────────────────────────────────────────────────────────────────

export interface Stock {
  id: number
  product: number
  product_name: string
  product_sku: string
  product_unit: string
  quantity: string
  source: 'manual' | 'purchase_order'
  purchase_order: number | null
  created_at: string
  updated_at: string
}

// ─── Purchase Orders ─────────────────────────────────────────────────────────

export interface PurchaseOrder {
  id: number
  product: number
  product_name: string
  product_sku: string
  quantity: string
  total_cost: string
  cost_per_unit: string
  notes: string
  created_at: string
  updated_at: string
}

export interface PurchaseOrderPayload {
  product: number
  quantity: string
  total_cost: string
  notes?: string
}

// ─── Sales Orders ────────────────────────────────────────────────────────────

export interface SalesOrder {
  id: number
  product: number
  product_name: string
  product_sku: string
  quantity: string
  price_per_unit: string
  revenue: string
  notes: string
  created_at: string
  updated_at: string
}

export interface SalesOrderPayload {
  product: number
  quantity: string
  price_per_unit: string
  notes?: string
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DashboardSummary {
  total_cost: string
  total_revenue: string
  profit: string
  margin_pct: string
}

export interface ProductFinancials {
  product_id: number
  product_name: string
  product_sku: string
  product_unit: string
  total_cost: string
  total_revenue: string
  profit: string
  margin_pct: string
  units_purchased: string
  units_sold: string
  current_stock: string
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
