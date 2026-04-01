import { useQuery } from '@tanstack/react-query'
import {
  Title, Text, Stack, Group, Paper, Loader, Table,
  Badge, ScrollArea,
} from '@mantine/core'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import { dashboardApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import { fmt, profitColor } from '../utils/format'
import StatCard from '../components/ui/StatCard'

export default function DashboardPage() {
  const summary = useQuery({
    queryKey: queryKeys.dashboard.summary,
    queryFn: dashboardApi.summary,
  })

  const perProduct = useQuery({
    queryKey: queryKeys.dashboard.perProduct,
    queryFn: dashboardApi.perProduct,
  })

  if (summary.isLoading || perProduct.isLoading) {
    return (
      <Stack align="center" mt={80}>
        <Loader color="green" />
        <Text c="dimmed">Loading dashboard…</Text>
      </Stack>
    )
  }

  const s = summary.data
  const chartData = (perProduct.data ?? []).map((p) => ({
    name: p.product_sku,
    Cost: Number(p.total_cost),
    Revenue: Number(p.total_revenue),
    Profit: Number(p.profit),
  }))

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Dashboard</Title>
        <Text c="dimmed" size="sm">Financial overview across all products</Text>
      </div>

      {/* KPI Cards */}
      <Group grow wrap="wrap" gap="md">
        <StatCard
          label="Total Revenue"
          value={s ? fmt.currency(s.total_revenue) : '—'}
          icon="💵"
          color="green"
        />
        <StatCard
          label="Total Cost"
          value={s ? fmt.currency(s.total_cost) : '—'}
          icon="🏷️"
          color="orange"
        />
        <StatCard
          label="Profit"
          value={s ? fmt.currency(s.profit) : '—'}
          icon="📈"
          color={s && Number(s.profit) >= 0 ? 'teal' : 'red'}
        />
        <StatCard
          label="Margin"
          value={s ? fmt.percent(s.margin_pct) : '—'}
          icon="🎯"
          color="blue"
          sub="(profit / cost) × 100"
        />
      </Group>

      {/* Bar chart */}
      {chartData.length > 0 && (
        <Paper withBorder p="md" radius="md">
          <Text fw={600} mb="md">Revenue vs Cost vs Profit by Product</Text>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(v) => fmt.currency(v as number)} />
              <Legend />
              <Bar dataKey="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Cost" fill="#fb923c" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Profit" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      )}

      {/* Per-product table */}
      <Paper withBorder radius="md">
        <Text fw={600} p="md" pb={0}>Per-Product Breakdown</Text>
        <ScrollArea>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Product</Table.Th>
                <Table.Th>SKU</Table.Th>
                <Table.Th>Cost</Table.Th>
                <Table.Th>Revenue</Table.Th>
                <Table.Th>Profit</Table.Th>
                <Table.Th>Margin</Table.Th>
                <Table.Th>Stock</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {(perProduct.data ?? []).map((row) => (
                <Table.Tr key={row.product_id}>
                  <Table.Td fw={500}>{row.product_name}</Table.Td>
                  <Table.Td>
                    <Badge variant="light" color="gray" size="sm">{row.product_sku}</Badge>
                  </Table.Td>
                  <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                    {fmt.currency(row.total_cost)}
                  </Table.Td>
                  <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                    {fmt.currency(row.total_revenue)}
                  </Table.Td>
                  <Table.Td>
                    <Badge color={profitColor(row.profit)} variant="light">
                      {fmt.currency(row.profit)}
                    </Badge>
                  </Table.Td>
                  <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                    {fmt.percent(row.margin_pct)}
                  </Table.Td>
                  <Table.Td>
                    {fmt.number(row.current_stock)} {row.product_unit}
                  </Table.Td>
                </Table.Tr>
              ))}
              {(perProduct.data ?? []).length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={7} ta="center" c="dimmed" py="xl">
                    No data yet. Create products and orders to see metrics.
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>
      </Paper>
    </Stack>
  )
}
