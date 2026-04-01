import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Title, Text, Stack, Button, Group, TextInput, Textarea,
  Select, Paper,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { productsApi } from '../api'
import { queryKeys } from '../utils/queryKeys'
import ApiErrorAlert from '../components/ui/ApiErrorAlert'
import type { ProductPayload, Unit } from '../types'

const UNITS: { value: Unit; label: string }[] = [
  { value: 'kg', label: 'kg — Kilogram' },
  { value: 'g', label: 'g — Gram' },
  { value: 'L', label: 'L — Liter' },
  { value: 'mL', label: 'mL — Milliliter' },
  { value: 'unit', label: 'unit — Unit' },
]

export default function CreateProductPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()

  const form = useForm<ProductPayload>({
    initialValues: { name: '', description: '', sku: '', unit: 'unit' },
    validate: {
      name: (v) => (!v.trim() ? 'Name is required' : null),
      sku: (v) => (!v.trim() ? 'SKU is required' : null),
      unit: (v) => (!v ? 'Unit is required' : null),
    },
  })

  const mutation = useMutation({
    mutationFn: productsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all })
      notifications.show({ title: 'Created', message: 'Product added successfully', color: 'green' })
      navigate('/products')
    },
  })

  return (
    <Stack gap="lg" maw={560}>
      <div>
        <Title order={2}>New Product</Title>
        <Text c="dimmed" size="sm">Add a product to your catalogue</Text>
      </div>

      {mutation.isError && <ApiErrorAlert error={mutation.error} />}

      <Paper withBorder p="xl" radius="md">
        <form onSubmit={form.onSubmit((v) => mutation.mutate(v))}>
          <Stack gap="md">
            <TextInput
              label="Product Name"
              placeholder="e.g. Organic Olive Oil"
              required
              {...form.getInputProps('name')}
            />
            <TextInput
              label="SKU / Code"
              placeholder="e.g. OO-500ML-001"
              required
              {...form.getInputProps('sku')}
            />
            <Select
              label="Unit of Measurement"
              data={UNITS}
              required
              {...form.getInputProps('unit')}
            />
            <Textarea
              label="Description"
              placeholder="Optional notes about this product…"
              rows={3}
              {...form.getInputProps('description')}
            />
            <Group justify="flex-end" mt="xs">
              <Button variant="default" onClick={() => navigate('/products')}>Cancel</Button>
              <Button type="submit" color="green" loading={mutation.isPending}>
                Create Product
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </Stack>
  )
}
