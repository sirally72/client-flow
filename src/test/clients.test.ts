import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import type { Client, ClientFormInput } from '@/types'
import {
  validateClient,
  createClient,
  updateClient,
  filterClients,
  statusCounts,
  totalValue,
  loadStoredClients,
  persistClients,
} from '@/utils/clients'
import { clearClients } from '@/utils/storage'
import { formatCurrency, formatDate } from '@/types'

const baseForm: ClientFormInput = {
  name: 'Acme Corporation',
  email: 'billing@acme.example',
  company: 'Acme Co',
  status: 'active',
  value: '1500.00',
  notes: 'Onboarding notes',
}

const baseClient: Client = {
  id: 'client-1',
  name: 'Acme Corporation',
  email: 'billing@acme.example',
  company: 'Acme Co',
  status: 'active',
  value: 1500,
  notes: 'Onboarding notes',
  createdAt: '2026-01-05T10:00:00.000Z',
  updatedAt: '2026-01-05T10:00:00.000Z',
}

let store: Record<string, string>
const mockLocalStorage = () => {
  store = {}
  const mock = {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      Object.keys(store).forEach((k) => delete store[k])
    },
  }
  Object.defineProperty(window, 'localStorage', { value: mock })
}

describe('validateClient', () => {
  it('accepts a complete valid form', () => {
    expect(validateClient(baseForm)).toEqual([])
  })

  it('requires a name', () => {
    const errors = validateClient({ ...baseForm, name: '   ' })
    expect(errors.some((e) => e.field === 'name')).toBe(true)
  })

  it('requires a valid email', () => {
    const errors = validateClient({ ...baseForm, email: 'not-an-email' })
    expect(errors.some((e) => e.field === 'email')).toBe(true)
  })

  it('rejects negative project values', () => {
    const errors = validateClient({ ...baseForm, value: '-50' })
    expect(errors.some((e) => e.field === 'value')).toBe(true)
  })

  it('accepts non-numeric empty value as zero', () => {
    expect(validateClient({ ...baseForm, value: '' })).toEqual([])
    expect(validateClient({ ...baseForm, value: 'not a number' }).some((e) => e.field === 'value')).toBe(true)
  })
})

describe('createClient', () => {
  it('creates a client with an id, timestamps, and parsed value', () => {
    const client = createClient(baseForm)
    expect(typeof client.id).toBe('string')
    expect(client.id.length).toBeGreaterThan(0)
    expect(client.name).toBe('Acme Corporation')
    expect(client.value).toBe(1500)
    expect(client.createdAt).toBe(client.updatedAt)
    expect(new Date(client.createdAt).getTime()).toBeGreaterThan(0)
  })

  it('trims whitespace from fields', () => {
    const client = createClient({ ...baseForm, name: '  Acme  ', value: ' 1000 ' })
    expect(client.name).toBe('Acme')
    expect(client.value).toBe(1000)
  })
})

describe('updateClient', () => {
  it('updates fields and refreshed updatedAt while keeping id and createdAt', () => {
    const updated = updateClient(baseClient, {
      ...baseForm,
      name: 'Acme Global',
      value: '2000',
    })
    expect(updated.id).toBe('client-1')
    expect(updated.createdAt).toBe('2026-01-05T10:00:00.000Z')
    expect(updated.name).toBe('Acme Global')
    expect(updated.value).toBe(2000)
    expect(updated.updatedAt).not.toBe(baseClient.updatedAt)
  })
})

describe('filterClients', () => {
  const clients: Client[] = [
    { ...baseClient, id: 'a', name: 'Alpha', status: 'lead' },
    { ...baseClient, id: 'b', name: 'Beta', status: 'active', company: 'Beta LLC' },
    { ...baseClient, id: 'c', name: 'Gamma', email: 'gamma@example.com', status: 'completed' },
  ]

  it('filters by status', () => {
    expect(filterClients(clients, { status: 'lead', search: '' })).toHaveLength(1)
    expect(filterClients(clients, { status: 'active', search: '' })).toHaveLength(1)
  })

  it('searches name, company, and email case-insensitively', () => {
    expect(filterClients(clients, { status: '', search: 'gamma' })).toHaveLength(1)
    expect(filterClients(clients, { status: '', search: 'BETA' })).toHaveLength(1)
    expect(filterClients(clients, { status: '', search: 'example' })).toHaveLength(3)
  })

  it('combines status and search', () => {
    expect(filterClients(clients, { status: 'completed', search: 'gamma' })).toHaveLength(1)
    expect(filterClients(clients, { status: 'completed', search: 'alpha' })).toHaveLength(0)
  })
})

describe('statusCounts', () => {
  const clients: Client[] = [
    { ...baseClient, id: 'a', status: 'lead' },
    { ...baseClient, id: 'b', status: 'lead' },
    { ...baseClient, id: 'c', status: 'active' },
  ]

  it('returns a count for every status', () => {
    const counts = statusCounts(clients)
    expect(counts).toHaveLength(5)
    expect(counts.find((c) => c.status === 'lead')?.count).toBe(2)
    expect(counts.find((c) => c.status === 'active')?.count).toBe(1)
    expect(counts.find((c) => c.status === 'archived')?.count).toBe(0)
  })
})

describe('totalValue', () => {
  it('sums project values', () => {
    const clients: Client[] = [
      { ...baseClient, id: 'a', value: 100 },
      { ...baseClient, id: 'b', value: 250.5 },
    ]
    expect(totalValue(clients)).toBe(350.5)
    expect(totalValue([])).toBe(0)
  })
})

describe('formatCurrency and formatDate', () => {
  it('formats currency and dates', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50')
    expect(formatDate('2026-01-05T10:00:00.000Z')).toContain('2026')
  })
})

describe('client persistence', () => {
  beforeEach(() => {
    mockLocalStorage()
  })

  afterEach(() => {
    clearClients()
  })

  it('saves and loads clients through localStorage', () => {
    persistClients([baseClient])
    const loaded = loadStoredClients()
    expect(loaded).toHaveLength(1)
    expect(loaded[0].id).toBe('client-1')
    expect(loaded[0].name).toBe('Acme Corporation')
  })

  it('returns an empty array for invalid stored data', () => {
    store[`clientflow-clients`] = 'not-json'
    expect(loadStoredClients()).toEqual([])
    store[`clientflow-clients`] = JSON.stringify([{ name: 'broken' }])
    expect(loadStoredClients()).toEqual([])
  })
})
