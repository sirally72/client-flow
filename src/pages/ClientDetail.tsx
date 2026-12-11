import { useCallback, useState } from 'react'
import { useParams, Link } from 'wouter'
import type { Client, ClientFormInput, ClientStatus } from '@/types'
import { STATUS_LABEL, CLIENT_STATUSES, EMPTY_FORM } from '@/types'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import { updateClient, validateClient, formatCurrency, formatDate } from '@/utils/clients'

interface ClientDetailProps {
  clients: Client[]
  onChange: (clients: Client[]) => void
}

export default function ClientDetailPage({ clients, onChange }: ClientDetailProps) {
  const params = useParams<{ id: string }>()
  const id = params.id
  const client = clients.find((c) => c['id'] === id)

  const [form, setForm] = useState<ClientFormInput>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [editing, setEditing] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)

  const handleSave = useCallback(() => {
    if (!client) return
    const errors = validateClient(form)
    const byField: Record<string, string> = {}
    errors.forEach((e) => {
      byField[e.field] = e.message
    })
    if (errors.length > 0) {
      setFormErrors(byField)
      return
    }
    const next = updateClient(client, form)
    onChange(clients.map((c) => (c['id'] === id ? next : c)))
    setFormErrors({})
    setEditing(false)
  }, [client, id, form, clients, onChange])

  if (!client) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-token-text">Client not found</h1>
        </div>
        <div className="token-card text-center py-12">
          <p className="text-token-text-secondary">The requested client does not exist.</p>
          <Link href="/clients" className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm">
            Back to clients
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-token-text">{client.name}</h1>
          <p className="text-token-text-secondary mt-1">
            <span className={`status-chip status-chip-${client.status}`}>
              {STATUS_LABEL[client.status]}
            </span>{' '}
            • {formatCurrency(client.value)}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => {
              setForm({
                name: client.name,
                email: client.email,
                company: client.company,
                status: client.status,
                value: String(client.value),
                notes: client.notes,
              })
              setFormErrors({})
              setEditing(true)
            }}
            variant="primary"
          >
            Edit
          </Button>
          <Button onClick={() => setDeleteConfirm(true)} variant="danger">
            Delete client
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="token-card p-6">
          <p className="text-xs font-semibold text-token-text-secondary uppercase">Company</p>
          <p className="text-sm text-token-text">{client.company || '—'}</p>
          <p className="text-xs font-semibold text-token-text-secondary uppercase mt-4">Email</p>
          <p className="text-sm text-token-text truncate">{client.email}</p>
          <p className="text-xs font-semibold text-token-text-secondary uppercase mt-4">Value</p>
          <p className="text-sm font-medium text-token-text">{formatCurrency(client.value)}</p>
        </div>
        <div className="token-card p-6">
          <p className="text-xs font-semibold text-token-text-secondary uppercase">Status</p>
          <p className="text-sm font-medium text-token-text">{STATUS_LABEL[client.status]}</p>
          <p className="text-xs font-semibold text-token-text-secondary uppercase mt-4">Created</p>
          <p className="text-sm text-token-text-secondary">{formatDate(client.createdAt)}</p>
          <p className="text-xs font-semibold text-token-text-secondary uppercase mt-4">Last updated</p>
          <p className="text-sm text-token-text-secondary">{formatDate(client.updatedAt)}</p>
        </div>
      </div>

      <div className="token-card">
        <h3 className="text-sm font-semibold text-token-text mb-3">Notes</h3>
        <p className="text-sm text-token-text whitespace-pre-wrap break-words">
          {client.notes || 'No notes yet.'}
        </p>
      </div>

      {deleteConfirm && (
        <div className="token-card p-4 rounded-lg bg-token-danger/10 border border-token-danger/30">
          <p className="text-sm text-token-danger">
            Delete “{client.name}”? This cannot be undone.
          </p>
          <div className="flex gap-3 mt-3">
            <Button onClick={() => { onChange(clients.filter((c) => c['id'] !== id)); setDeleteConfirm(false) }} variant="danger">
              Delete
            </Button>
            <Button onClick={() => setDeleteConfirm(false)} variant="secondary">
              Cancel
            </Button>
          </div>
        </div>
      )}

      {editing && (
        <div className="token-card">
          <h3 className="text-sm font-semibold text-token-text mb-4">Edit Client</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleSave() }} className="space-y-4">
            <Input
              label="Client name"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value })
                setFormErrors((prev) => ({ ...prev, ['name']: '' }))
              }}
              error={formErrors['name']}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value })
                setFormErrors((prev) => ({ ...prev, ['email']: '' }))
              }}
              error={formErrors['email']}
            />
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => {
                setForm({ ...form, company: e.target.value })
                setFormErrors((prev) => ({ ...prev, ['company']: '' }))
              }}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as ClientStatus })
              }
            >
              {CLIENT_STATUSES.map((status: ClientStatus) => (
                <option key={status} value={status}>{STATUS_LABEL[status]}</option>
              ))}
            </Select>
            <Input
              label="Project value (USD)"
              type="number"
              min="0"
              step="0.01"
              value={form.value}
              onChange={(e) => {
                setForm({ ...form, value: e.target.value })
                setFormErrors((prev) => ({ ...prev, ['value']: '' }))
              }}
              error={formErrors['value']}
            />
            <div className="mb-4">
              <label className="block text-sm font-medium text-token-text mb-1.5">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="input-field w-full min-h-[96px]"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                onClick={() => setEditing(false)}
                variant="secondary"
              >
                Cancel
              </Button>
              <Button variant="primary">Save changes</Button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-3">
        <Link
          href="/clients"
          className="btn-secondary px-5 py-2.5 text-sm text-center"
        >
          Back to clients
        </Link>
      </div>
    </div>
  )
}
