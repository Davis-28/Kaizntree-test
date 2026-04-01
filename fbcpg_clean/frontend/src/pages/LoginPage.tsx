import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Paper, TextInput, PasswordInput, Button,
  Title, Text, Stack, Alert, Anchor, Divider,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useAuth } from '../hooks/useAuth'
import { authApi } from '../api'

type Mode = 'login' | 'register'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<Mode>('login')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const form = useForm({
    initialValues: {
      username: '',
      email: '',
      password: '',
      password_confirm: '',
    },
    validate: {
      username: (v) => (!v ? 'Username is required' : null),
      password: (v) => (v.length < 8 ? 'Min 8 characters' : null),
      password_confirm: (v, vals) =>
        mode === 'register' && v !== vals.password ? 'Passwords must match' : null,
    },
  })

  const handleSubmit = async (values: typeof form.values) => {
    setError(null)
    setLoading(true)
    try {
      if (mode === 'login') {
        await login({ username: values.username, password: values.password })
      } else {
        await authApi.register({
          username: values.username,
          email: values.email,
          password: values.password,
          password_confirm: values.password_confirm,
        })
        await login({ username: values.username, password: values.password })
      }
      navigate('/')
    } catch (err: unknown) {
      const ax = err as { response?: { data?: Record<string, string[]> } }
      const data = ax?.response?.data
      if (data) {
        const msg = Object.entries(data)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ')
        setError(msg)
      } else {
        setError('Login failed. Check your credentials.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
      }}
    >
      <Paper withBorder shadow="xl" p={36} radius="lg" w={420}>
        <Stack gap="xs" mb="lg">
          <Text size="xl" fw={700} c="green.7">🌿 CPG Inventory</Text>
          <Title order={2}>{mode === 'login' ? 'Welcome back' : 'Create account'}</Title>
          <Text size="sm" c="dimmed">
            {mode === 'login'
              ? 'Sign in to manage your F&B inventory'
              : 'Start tracking your inventory today'}
          </Text>
        </Stack>

        {error && (
          <Alert color="red" mb="md" onClose={() => setError(null)} withCloseButton>
            {error}
          </Alert>
        )}

        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="sm">
            <TextInput
              label="Username"
              placeholder="your_username"
              {...form.getInputProps('username')}
            />
            {mode === 'register' && (
              <TextInput
                label="Email"
                placeholder="you@company.com"
                type="email"
                {...form.getInputProps('email')}
              />
            )}
            <PasswordInput
              label="Password"
              placeholder="••••••••"
              {...form.getInputProps('password')}
            />
            {mode === 'register' && (
              <PasswordInput
                label="Confirm Password"
                placeholder="••••••••"
                {...form.getInputProps('password_confirm')}
              />
            )}
            <Button type="submit" color="green" fullWidth loading={loading} mt="xs">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </Stack>
        </form>

        <Divider my="md" />
        <Text ta="center" size="sm">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <Anchor
            component="button"
            type="button"
            c="green"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null) }}
          >
            {mode === 'login' ? 'Register' : 'Sign in'}
          </Anchor>
        </Text>
      </Paper>
    </Box>
  )
}
