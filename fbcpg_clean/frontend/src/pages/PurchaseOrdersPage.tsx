import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Title, Text, Stack, Button, Group, Table, Badge,
  Loader, Paper, ScrollArea, Modal, NumberInput, Textarea, Select,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { purchaseOrdersApi, productsApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import { fmt } from '../utils/format'
import ApiErrorAlert from '../components/ui/ApiErrorAlert'

export default function PurchaseOrdersPage() {
  const qc = useQueryClient()
  const [opened, setOpened] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.purchaseOrders.list(),
    queryFn: () => purchaseOrdersApi.list(),
  })

  const products = useQuery({
    queryKey: queryKeys.products.list(),
    queryFn: () => productsApi.list(),
  })

  const form = useForm({
    initialValues: { product: '', quantity: 0, total_cost: 0, notes: '' },
    validate: {
      product: (v) => (!v ? 'Product is required' : null),
      quantity: (v) => (v <= 0 ? 'Quantity must be > 0' : null),
      total_cost: (v) => (v < 0 ? 'Cost cannot be negative' : null),
    },
  })

  const mutation = useMutation({
    mutationFn: purchaseOrdersApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.purchaseOrders.all })
      qc.invalidateQueries({ queryKey: queryKeys.stocks.all })
      qc.invalidateQueries({ queryKey: queryKeys.products.all })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.summary })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.perProduct })
      notifications.show({ title: 'Created', message: 'Purchase order placed & stock updated', color: 'green' })
      setOpened(false)
      form.reset()
    },
  })

  const productOptions = (products.data?.results ?? []).map((p) => ({
    value: String(p.id),
    label: `${p.name} (${p.sku})`,
  }))

  const unitCost =
    form.values.quantity > 0
      ? (form.values.total_cost / form.values.quantity).toFixed(4)
      : '—'

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Purchase Orders</Title>
          <Text c="dimmed" size="sm">Record inbound stock purchases</Text>
        </div>
        <Button color="green" onClick={() => setOpened(true)} leftSection="➕">
          New Purchase Order
        </Button>
      </Group>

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
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Total Cost</Table.Th>
                  <Table.Th>Cost / Unit</Table.Th>
                  <Table.Th>Date</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(data?.results ?? []).map((po) => (
                  <Table.Tr key={po.id}>
                    <Table.Td><Text c="dimmed" fz="sm">#{po.id}</Text></Table.Td>
                    <Table.Td fw={500}>{po.product_name}</Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.number(po.quantity)}
                    </Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.currency(po.total_cost)}
                    </Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.currency(po.cost_per_unit)}
                    </Table.Td>
                    <Table.Td><Text c="dimmed" fz="sm">{fmt.date(po.created_at)}</Text></Table.Td>
                  </Table.Tr>
                ))}
                {(data?.results ?? []).length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={6} ta="center" c="dimmed" py="xl">
                      No purchase orders yet.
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
        title={<Text fw={600}>New Purchase Order</Text>}
        centered
        size="md"
      >
        {mutation.isError && <ApiErrorAlert error={mutation.error} />}
        <form
          onSubmit={form.onSubmit((v) =>
            mutation.mutate({
              product: Number(v.product),
              quantity: String(v.quantity),
              total_cost: String(v.total_cost),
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
              label="Total Cost ($)"
              min={0}
              step={0.01}
              decimalScale={2}
              prefix="$"
              required
              {...form.getInputProps('total_cost')}
            />
            <Text size="sm" c="dimmed">
              Cost per unit:{' '}
              <Badge variant="light" color="orange" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                ${unitCost}
              </Badge>
            </Text>
            <Textarea label="Notes (optional)" rows={2} {...form.getInputProps('notes')} />
            <Group justify="flex-end" mt="xs">
              <Button variant="default" onClick={() => setOpened(false)}>Cancel</Button>
              <Button type="submit" color="green" loading={mutation.isPending}>
                Create & Add Stock
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  )
}
