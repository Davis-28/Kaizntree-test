import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Title, Text, Stack, Button, Group, Table, Badge,
  ActionIcon, Loader, TextInput, Paper, ScrollArea,
  Modal, Tooltip,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { productsApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import { fmt } from '../utils/format'

export default function ProductsPage() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<number | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.products.list({ search }),
    queryFn: () => productsApi.list(search ? { search } : undefined),
  })

  const deleteMut = useMutation({
    mutationFn: (id: number) => productsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all })
      notifications.show({ title: 'Deleted', message: 'Product removed', color: 'red' })
      setDeleteId(null)
    },
  })

  const unitColor: Record<string, string> = {
    kg: 'blue', g: 'cyan', L: 'teal', mL: 'indigo', unit: 'violet',
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Products</Title>
          <Text c="dimmed" size="sm">Manage your product catalogue</Text>
        </div>
        <Button component={Link} to="/products/new" color="green" leftSection="➕">
          New Product
        </Button>
      </Group>

      <Group>
        <TextInput
          placeholder="Search by name or SKU…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1 }}
        />
      </Group>

      <Paper withBorder radius="md">
        {isLoading ? (
          <Stack align="center" py="xl">
            <Loader color="green" />
          </Stack>
        ) : (
          <ScrollArea>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>SKU</Table.Th>
                  <Table.Th>Unit</Table.Th>
                  <Table.Th>Stock</Table.Th>
                  <Table.Th>Created</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {(data?.results ?? []).map((product) => (
                  <Table.Tr key={product.id}>
                    <Table.Td fw={500}>{product.name}</Table.Td>
                    <Table.Td>
                      <Badge variant="outline" color="gray" size="sm">{product.sku}</Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={unitColor[product.unit] ?? 'gray'} size="sm">
                        {product.unit}
                      </Badge>
                    </Table.Td>
                    <Table.Td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
                      {fmt.number(product.current_stock)}
                    </Table.Td>
                    <Table.Td><Text c="dimmed" fz="sm">{fmt.date(product.created_at)}</Text></Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Tooltip label="Delete">
                          <ActionIcon
                            color="red"
                            variant="subtle"
                            onClick={() => setDeleteId(product.id)}
                          >
                            🗑
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
                {(data?.results ?? []).length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={6} ta="center" c="dimmed" py="xl">
                      No products yet.{' '}
                      <Text component={Link} to="/products/new" c="green" span>
                        Create your first product →
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        )}
      </Paper>

      <Modal
        opened={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete product?"
        centered
      >
        <Text size="sm" c="dimmed" mb="md">
          This will permanently delete the product. Orders and stock linked to it will be retained.
        </Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button
            color="red"
            loading={deleteMut.isPending}
            onClick={() => deleteId && deleteMut.mutate(deleteId)}
          >
            Delete
          </Button>
        </Group>
      </Modal>
    </Stack>
  )
}
