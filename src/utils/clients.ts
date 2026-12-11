import {
  CLIENT_STATUSES,
  STATUS_LABEL,
  type Client,
  type ClientFormInput,
  type ClientFilters,
  type StatusCount,
  type ValidationError,
} from '@/types'
import { loadClients, saveClients, STORAGE_KEY } from '@/utils/storage'
import { formatCurrency, formatDate, nowIso } from '@/types'

export { STORAGE_KEY }
export { formatCurrency, formatDate, nowIso }

export const loadStoredClients = (): Client[] => {
  return loadClients()
}

export const persistClients = (clients: Client[]): void => {
  saveClients(clients)
}

export const validateClient = (input: ClientFormInput): ValidationError[] => {
  const errors: ValidationError[] = []

  if (!input.name.trim()) {
    errors.push({ field: 'name', message: 'Client name is required.' })
  }

  if (!input.email.trim()) {
    errors.push({ field: 'email', message: 'Client email is required.' })
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address.' })
  }

  const value = Number(input.value)
  if (input.value.trim() !== '' && (!Number.isFinite(value) || value < 0)) {
    errors.push({ field: 'value', message: 'Project value must be zero or greater.' })
  }

  return errors
}

export const createClient = (input: ClientFormInput): Client => {
  const now = nowIso()
  return {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim(),
    status: input.status,
    value: Number(input.value) || 0,
    notes: input.notes.trim(),
    createdAt: now,
    updatedAt: now,
  }
}

export const updateClient = (client: Client, input: ClientFormInput): Client => {
  return {
    ...client,
    name: input.name.trim(),
    email: input.email.trim(),
    company: input.company.trim(),
    status: input.status,
    value: Number(input.value) || 0,
    notes: input.notes.trim(),
    updatedAt: nowIso(),
  }
}

export const filterClients = (clients: Client[], filters: ClientFilters): Client[] => {
  return clients.filter((client) => {
    if (filters.status && client.status !== filters.status) return false
    const term = filters.search.toLowerCase()
    return (
      client.name.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term) ||
      client.company.toLowerCase().includes(term)
    )
  })
}

export const statusCounts = (clients: Client[]): StatusCount[] => {
  return CLIENT_STATUSES.map((status) => ({
    status,
    label: STATUS_LABEL[status],
    count: clients.filter((client) => client.status === status).length,
  }))
}

export const totalValue = (clients: Client[]): number => {
  return clients.reduce((sum, client) => sum + client.value, 0)
}
