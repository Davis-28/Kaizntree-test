import { Paper, Text, Group, ThemeIcon } from '@mantine/core'

interface StatCardProps {
  label: string
  value: string
  icon: string
  color?: string
  sub?: string
}

export default function StatCard({ label, value, icon, color = 'green', sub }: StatCardProps) {
  return (
    <Paper withBorder p="md" radius="md" style={{ flex: 1, minWidth: 160 }}>
      <Group justify="space-between" mb={4}>
        <Text size="sm" c="dimmed" fw={500}>{label}</Text>
        <ThemeIcon color={color} variant="light" size="md" radius="md">
          <span style={{ fontSize: 14 }}>{icon}</span>
        </ThemeIcon>
      </Group>
      <Text fw={700} size="xl" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
        {value}
      </Text>
      {sub && <Text size="xs" c="dimmed" mt={2}>{sub}</Text>}
    </Paper>
  )
}
