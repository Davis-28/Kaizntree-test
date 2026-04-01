import { Link, useLocation, Outlet } from 'react-router-dom'
import {
  AppShell, Group, Text, NavLink, ActionIcon, Burger,
  Avatar, Menu, Divider, Box,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useAuth } from '../../hooks/useAuth'

const navItems = [
  { label: 'Dashboard', href: '/', icon: '📊' },
  { label: 'Products', href: '/products', icon: '📦' },
  { label: 'Stock', href: '/stocks', icon: '🏭' },
  { label: 'Purchase Orders', href: '/purchase-orders', icon: '🛒' },
  { label: 'Sales Orders', href: '/sales-orders', icon: '💰' },
]

export default function AppLayout() {
  const [opened, { toggle }] = useDisclosure()
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: 'sm', collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
            <Text fw={700} size="lg" c="green.7" style={{ fontFamily: 'DM Sans, sans-serif' }}>
              🌿 CPG Inventory
            </Text>
          </Group>
          <Menu shadow="md" width={200}>
            <Menu.Target>
              <ActionIcon variant="subtle" radius="xl" size="lg">
                <Avatar size="sm" color="green" radius="xl">
                  {user?.username?.[0]?.toUpperCase()}
                </Avatar>
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>{user?.username}</Menu.Label>
              <Menu.Label c="dimmed">{user?.email}</Menu.Label>
              <Divider />
              <Menu.Item color="red" onClick={logout}>
                Sign out
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <Box>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              to={item.href}
              label={item.label}
              leftSection={<span>{item.icon}</span>}
              active={location.pathname === item.href}
              style={{ borderRadius: 8, marginBottom: 2 }}
            />
          ))}
        </Box>
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  )
}
