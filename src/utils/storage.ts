import type { Client } from '@/types'

export const STORAGE_KEY = 'clientflow-clients'

const isClient = (value: unknown): value is Client => {
  if (!value || typeof value !== 'object') return false
  const c = value as Record<string, unknown>
  return (
    typeof c['id'] === 'string' &&
    typeof c['name'] === 'string' &&
    typeof c['email'] === 'string' &&
    typeof c['company'] === 'string' &&
    typeof c['value'] === 'number' &&
    typeof c['notes'] === 'string' &&
    typeof c['createdAt'] === 'string' &&
    typeof c['updatedAt'] === 'string'
  )
}

export const loadClients = (): Client[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isClient)) return []
    return parsed
  } catch {
    return []
  }
}

export const saveClients = (clients: Client[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients))
}

export const clearClients = (): void => {
  localStorage.removeItem(STORAGE_KEY)
}
