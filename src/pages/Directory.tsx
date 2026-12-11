import { useCallback, useState } from 'react'
import { Link } from 'wouter'
import type { Client, ClientFormInput, ClientStatus } from '@/types'
import { STATUS_LABEL, EMPTY_FORM, CLIENT_STATUSES } from '@/types'
import { Button } from '@/components/Button'
import { Input } from '@/components/Input'
import { Select } from '@/components/Select'
import {
  createClient,
  filterClients,
  formatCurrency,
  formatDate,
  validateClient,
} from '@/utils/clients'

interface DirectoryProps {
  clients: Client[]
  onChange: (clients: Client[]) => void
}

export default function DirectoryPage({ clients, onChange }: DirectoryProps) {
  const [filters, setFilters] = useState<{ status: ClientStatus | ''; search: string }>({
    status: '',
    search: '',
  })
  const [form, setForm] = useState<ClientFormInput>({ ...EMPTY_FORM })
  const [formOpen, setFormOpen] = useState(false)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const filtered = filterClients(clients, filters)

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value as ClientStatus | '' }))
  }, [])

  const handleFormChange = useCallback((key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => ({ ...prev, [key]: '' }))
  }, [])

  const handleCreate = useCallback(() => {
    const errors = validateClient(form)
    const byField: Record<string, string> = {}
    errors.forEach((e) => (byField[e.field] = e.message))
    if (errors.length > 0) {
      setFormErrors(byField)
      return
    }
    const next = createClient(form)
    onChange([...clients, next])
    setForm({ ...EMPTY_FORM })
    setFormOpen(false)
  }, [form, clients, onChange])

  const handleDelete = useCallback((id: string) => {
    if (!window.confirm('Delete this client? This cannot be undone.')) return
    onChange(clients.filter((c) => c.id !== id))
  }, [clients, onChange])

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-token-text">Clients</h1>
          <p className="text-token-text-secondary mt-1">
            Your client directory. {filtered.length} of {clients.length} client(s) shown.
          </p>
        </div>
        <div className="flex gap-3 sm:flex-shrink-0">
          <Button onClick={() => setFormOpen(true)} variant="primary">
            Add client
          </Button>
        </div>
      </div>

      <div className="token-card">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <Select
            label="Status"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="">All statuses</option>
            {CLIENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </Select>
          <Input
            label="Search"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Name, company, or email"
          />
        </div>
      </div>

      <div className="token-card overflow-x-auto">
        <table className="w-full text-left border-collapse divide-y divide-token-border">
          <thead>
            <tr>
              <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                Client
              </th>
              <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                Company
              </th>
              <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                Email
              </th>
              <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                Status
              </th>
              <th className="pb-3 text-right text-xs font-semibold text-token-text-secondary uppercase">
                Value
              </th>
              <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                Updated
              </th>
              <th className="pb-3 text-center text-xs font-semibold text-token-text-secondary uppercase">

              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-4 text-center text-token-text-secondary">
                  No clients match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((client) => (
                <tr key={client.id} className="hover:bg-token-surface-hover">
                  <td className="py-3">
                    <Link
                      href={`/clients/${client.id}`}
                      className="text-sm font-medium text-token-accent hover:text-token-accent-hover"
                    >
                      {client.name}
                    </Link>
                  </td>
                  <td className="py-3 text-sm text-token-text-secondary">
                    {client.company || '—'}
                  </td>
                  <td className="py-3 text-sm text-token-text-secondary truncate max-w-[200px]">
                    {client.email}
                  </td>
                  <td className="py-3">
                    <span className={`status-chip status-chip-${client.status}`}>
                      {STATUS_LABEL[client.status]}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right">{formatCurrency(client.value)}</td>
                  <td className="py-3 text-sm text-token-text-secondary">
                    {formatDate(client.updatedAt)}
                  </td>
                  <td className="py-3 text-center">
                    <Button
                      onClick={() => setDeleteConfirm(client.id)}
                      variant="danger"
                      size="sm"
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <div className="token-card">
          <h3 className="text-sm font-semibold text-token-text mb-4">Add Client</h3>
          <form onSubmit={(e) => { e.preventDefault(); handleCreate() }} className="space-y-4">
            <Input
              label="Client name"
              value={form.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={formErrors['name']}
              placeholder="Acme Corporation"
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => handleFormChange('email', e.target.value)}
              error={formErrors['email']}
              placeholder="billing@acme.example"
            />
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => handleFormChange('company', e.target.value)}
              placeholder="Acme Corporation"
            />
            <Select label="Status" value={form.status} onChange={(e) => handleFormChange('status', e.target.value as ClientStatus)}>
              {CLIENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABEL[status]}
                </option>
              ))}
            </Select>
            <Input
              label="Project value (USD)"
              type="number"
              min="0"
              step="0.01"
              value={form.value}
              onChange={(e) => handleFormChange('value', e.target.value)}
              error={formErrors['value']}
              placeholder="0"
            />
            <div className="mb-4">
              <label className="block text-sm font-medium text-token-text mb-1.5">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => handleFormChange('notes', e.target.value)}
                className="input-field w-full min-h-[96px]"
                placeholder="Onboarding notes..."
              />
            </div>
            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                onClick={() => {
                  setForm({ ...EMPTY_FORM })
                  setFormErrors({})
                  setFormOpen(false)
                }}
                variant="secondary"
              >
                Cancel
              </Button>
              <Button variant="primary">Create client</Button>
            </div>
          </form>
        </div>
      )}

      {deleteConfirm !== null && (
        <div className="token-card p-4 rounded-lg bg-token-danger/10 border border-token-danger/30">
          <p className="text-sm text-token-danger">Confirm deletion of client?</p>
          <div className="flex gap-3 mt-3">
            <Button onClick={() => handleDelete(deleteConfirm!)} variant="danger">
              Delete
            </Button>
            <Button onClick={() => setDeleteConfirm(null)} variant="secondary">
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
