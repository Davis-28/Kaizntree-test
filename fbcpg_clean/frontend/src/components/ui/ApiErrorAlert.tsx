import { Alert } from '@mantine/core'
import type { AxiosError } from 'axios'

interface ApiErrorAlertProps {
  error: unknown
}

function extractMessage(error: unknown): string {
  const ax = error as AxiosError<Record<string, unknown>>
  if (ax?.response?.data) {
    const data = ax.response.data
    if (typeof data === 'string') return data
    const messages = Object.entries(data)
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
      .join(' | ')
    return messages
  }
  return 'An unexpected error occurred.'
}

export default function ApiErrorAlert({ error }: ApiErrorAlertProps) {
  return (
    <Alert color="red" title="Error" mb="md">
      {extractMessage(error)}
    </Alert>
  )
}
