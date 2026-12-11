export type ClientStatus = 'lead' | 'proposal' | 'active' | 'completed' | 'archived'

export interface Client {
  id: string
  name: string
  email: string
  company: string
  status: ClientStatus
  value: number
  notes: string
  createdAt: string
  updatedAt: string
}

export interface ClientFormInput {
  name: string
  email: string
  company: string
  status: ClientStatus
  value: string
  notes: string
}

export interface ValidationError {
  field: string
  message: string
}

export interface ClientFilters {
  status: ClientStatus | ''
  search: string
}

export interface StatusCount {
  status: ClientStatus
  label: string
  count: number
}

export const CLIENT_STATUSES: ClientStatus[] = ['lead', 'proposal', 'active', 'completed', 'archived']

export const STATUS_LABEL: Record<ClientStatus, string> = {
  lead: 'Lead',
  proposal: 'Proposal',
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
}

export const EMPTY_FORM: ClientFormInput = {
  name: '',
  email: '',
  company: '',
  status: 'lead',
  value: '',
  notes: '',
}

export const CURRENCY_SYMBOL = '$'

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export const formatDate = (value: string): string => {
  if (!value) return ''
  const d = new Date(value)
  if (isNaN(d.getTime())) return value
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const nowIso = (): string => new Date().toISOString()
