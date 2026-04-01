export const queryKeys = {
  products: {
    all: ['products'] as const,
    list: (params?: Record<string, string>) => ['products', 'list', params] as const,
    detail: (id: number) => ['products', id] as const,
  },
  stocks: {
    all: ['stocks'] as const,
    list: (params?: Record<string, string>) => ['stocks', 'list', params] as const,
  },
  purchaseOrders: {
    all: ['purchase-orders'] as const,
    list: (params?: Record<string, string>) => ['purchase-orders', 'list', params] as const,
  },
  salesOrders: {
    all: ['sales-orders'] as const,
    list: (params?: Record<string, string>) => ['sales-orders', 'list', params] as const,
  },
  dashboard: {
    summary: ['dashboard', 'summary'] as const,
    perProduct: ['dashboard', 'per-product'] as const,
  },
}
