import { apiClient } from './client'
import type {
  AuthTokens,
  LoginCredentials,
  User,
  Product,
  ProductPayload,
  PaginatedResponse,
  Stock,
  PurchaseOrder,
  PurchaseOrderPayload,
  SalesOrder,
  SalesOrderPayload,
  DashboardSummary,
  ProductFinancials,
} from '../types'

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (data: LoginCredentials) =>
    apiClient.post<AuthTokens>('/auth/login/', data).then((r) => r.data),

  register: (data: { username: string; email: string; password: string; password_confirm: string }) =>
    apiClient.post<User>('/auth/register/', data).then((r) => r.data),

  me: () => apiClient.get<User>('/auth/me/').then((r) => r.data),
}

// ─── Products ────────────────────────────────────────────────────────────────

export const productsApi = {
  list: (params?: Record<string, string>) =>
    apiClient.get<PaginatedResponse<Product>>('/products/', { params }).then((r) => r.data),

  get: (id: number) =>
    apiClient.get<Product>(`/products/${id}/`).then((r) => r.data),

  create: (data: ProductPayload) =>
    apiClient.post<Product>('/products/', data).then((r) => r.data),

  update: (id: number, data: Partial<ProductPayload>) =>
    apiClient.patch<Product>(`/products/${id}/`, data).then((r) => r.data),

  delete: (id: number) =>
    apiClient.delete(`/products/${id}/`).then((r) => r.data),
}

// ─── Stocks ──────────────────────────────────────────────────────────────────

export const stocksApi = {
  list: (params?: Record<string, string>) =>
    apiClient.get<PaginatedResponse<Stock>>('/stocks/', { params }).then((r) => r.data),

  create: (data: { product: number; quantity: string }) =>
    apiClient.post<Stock>('/stocks/', data).then((r) => r.data),
}

// ─── Purchase Orders ─────────────────────────────────────────────────────────

export const purchaseOrdersApi = {
  list: (params?: Record<string, string>) =>
    apiClient.get<PaginatedResponse<PurchaseOrder>>('/purchase-orders/', { params }).then((r) => r.data),

  get: (id: number) =>
    apiClient.get<PurchaseOrder>(`/purchase-orders/${id}/`).then((r) => r.data),

  create: (data: PurchaseOrderPayload) =>
    apiClient.post<PurchaseOrder>('/purchase-orders/', data).then((r) => r.data),
}

// ─── Sales Orders ────────────────────────────────────────────────────────────

export const salesOrdersApi = {
  list: (params?: Record<string, string>) =>
    apiClient.get<PaginatedResponse<SalesOrder>>('/sales-orders/', { params }).then((r) => r.data),

  get: (id: number) =>
    apiClient.get<SalesOrder>(`/sales-orders/${id}/`).then((r) => r.data),

  create: (data: SalesOrderPayload) =>
    apiClient.post<SalesOrder>('/sales-orders/', data).then((r) => r.data),
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export const dashboardApi = {
  summary: () =>
    apiClient.get<DashboardSummary>('/dashboard/').then((r) => r.data),

  perProduct: () =>
    apiClient.get<ProductFinancials[]>('/dashboard/products/').then((r) => r.data),
}
