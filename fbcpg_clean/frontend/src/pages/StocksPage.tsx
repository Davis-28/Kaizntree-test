import { useQuery } from '@tanstack/react-query'
import {
  Title, Text, Stack, Table, Badge,
  Loader, Paper, ScrollArea, Group,
} from '@mantine/core'
import { stocksApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import { fmt } from '../utils/format'

export default function StocksPage() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.stocks.list(),
    queryFn: () => stocksApi.list(),
  })

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Stock Entries</Title>
        <Text c="dimmed" size="sm">
          All inventory batches — created manually or via purchase orders
        </Text>
      </div>

      <Paper withBorder radius="md">
        {isLoading ? (
          <Group justify="center" py="xl"><Loader color="green" /></Group>
        ) : (
          <ScrollArea>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>#</Table.Th>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>SKU</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Source</Table.Th>
                  <Table.Th>Date</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(data?.results ?? []).map((s) => (
                  <Table.Tr key={s.id}>
                    <Table.Td><Text c="dimmed" fz="sm">{s.id}</Text></Table.Td>
                    <Table.Td fw={500}>{s.product_name}</Table.Td>
                    <Table.Td>
                      <Badge variant="outline" color="gray" size="sm">{s.product_sku}</Badge>
                    </Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.number(s.quantity)} {s.product_unit}
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={s.source === 'purchase_order' ? 'green' : 'blue'}
                        variant="light"
                        size="sm"
                      >
                        {s.source === 'purchase_order' ? 'Purchase Order' : 'Manual'}
                      </Badge>
                    </Table.Td>
                    <Table.Td><Text c="dimmed" fz="sm">{fmt.date(s.created_at)}</Text></Table.Td>
                  </Table.Tr>
                ))}
                {(data?.results ?? []).length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={6} ta="center" c="dimmed" py="xl">
                      No stock entries yet. Create a purchase order to add inventory.
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </Paper>
    </Stack>
  )
}
