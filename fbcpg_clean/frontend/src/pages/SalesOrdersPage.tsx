import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Title, Text, Stack, Button, Group, Table, Badge,
  Loader, Paper, ScrollArea, Modal, NumberInput, Textarea, Select,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { salesOrdersApi, productsApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import { fmt } from '../utils/format'
import ApiErrorAlert from '../components/ui/ApiErrorAlert'

export default function SalesOrdersPage() {
  const qc = useQueryClient()
  const [opened, setOpened] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.salesOrders.list(),
    queryFn: () => salesOrdersApi.list(),
  })

  const products = useQuery({
    queryKey: queryKeys.products.list(),
    queryFn: () => productsApi.list(),
  })

  const form = useForm({
    initialValues: { product: '', quantity: 0, price_per_unit: 0, notes: '' },
    validate: {
      product: (v) => (!v ? 'Product is required' : null),
      quantity: (v) => (v <= 0 ? 'Quantity must be > 0' : null),
      price_per_unit: (v) => (v < 0 ? 'Price cannot be negative' : null),
    },
  })

  const mutation = useMutation({
    mutationFn: salesOrdersApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.salesOrders.all })
      qc.invalidateQueries({ queryKey: queryKeys.stocks.all })
      qc.invalidateQueries({ queryKey: queryKeys.products.all })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.summary })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.perProduct })
      notifications.show({ title: 'Sold', message: 'Sales order recorded & stock deducted', color: 'blue' })
      setOpened(false)
      form.reset()
    },
  })

  const productOptions = (products.data?.results ?? []).map((p) => ({
    value: String(p.id),
    label: `${p.name} (${p.sku}) — stock: ${fmt.number(p.current_stock)}`,
  }))

  const previewRevenue =
    form.values.quantity > 0 && form.values.price_per_unit > 0
      ? fmt.currency(form.values.quantity * form.values.price_per_unit)
      : '—'

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Sales Orders</Title>
          <Text c="dimmed" size="sm">Record outbound sales — stock is deducted automatically</Text>
        </div>
        <Button color="blue" onClick={() => setOpened(true)} leftSection="➕">
          New Sale
        </Button>
      </Group>

      <Paper withBorder radius="md">
        {isLoading ? (
          <Group justify="center" py="xl"><Loader color="blue" /></Group>
        ) : (
          <ScrollArea>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>#</Table.Th>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Price / Unit</Table.Th>
                  <Table.Th>Revenue</Table.Th>
                  <Table.Th>Date</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(data?.results ?? []).map((so) => (
                  <Table.Tr key={so.id}>
                    <Table.Td><Text c="dimmed" fz="sm">#{so.id}</Text></Table.Td>
                    <Table.Td fw={500}>{so.product_name}</Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.number(so.quantity)}
                    </Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.currency(so.price_per_unit)}
                    </Table.Td>
                    <Table.Td>
                      <Badge color="green" variant="light" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {fmt.currency(so.revenue)}
                      </Badge>
                    </Table.Td>
                    <Table.Td><Text c="dimmed" fz="sm">{fmt.date(so.created_at)}</Text></Table.Td>
                  </Table.Tr>
                ))}
                {(data?.results ?? []).length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={6} ta="center" c="dimmed" py="xl">
                      No sales yet.
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </Paper>

      <Modal
        opened={opened}
        onClose={() => { setOpened(false); form.reset() }}
        title={<Text fw={600}>New Sales Order</Text>}
        centered
        size="md"
      >
        {mutation.isError && <ApiErrorAlert error={mutation.error} />}
        <form
          onSubmit={form.onSubmit((v) =>
            mutation.mutate({
              product: Number(v.product),
              quantity: String(v.quantity),
              price_per_unit: String(v.price_per_unit),
              notes: v.notes,
            })
          )}
        >
          <Stack gap="sm">
            <Select
              label="Product"
              placeholder="Select product…"
              data={productOptions}
              required
              searchable
              {...form.getInputProps('product')}
            />
            <NumberInput
              label="Quantity"
              min={0.0001}
              step={1}
              decimalScale={4}
              required
              {...form.getInputProps('quantity')}
            />
            <NumberInput
              label="Price per Unit ($)"
              min={0}
              step={0.01}
              decimalScale={2}
              prefix="$"
              required
              {...form.getInputProps('price_per_unit')}
            />
            <Text size="sm" c="dimmed">
              Estimated revenue:{' '}
              <Badge variant="light" color="green" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {previewRevenue}
              </Badge>
            </Text>
            <Textarea label="Notes (optional)" rows={2} {...form.getInputProps('notes')} />
            <Group justify="flex-end" mt="xs">
              <Button variant="default" onClick={() => setOpened(false)}>Cancel</Button>
              <Button type="submit" color="blue" loading={mutation.isPending}>
                Record Sale
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  )
}
