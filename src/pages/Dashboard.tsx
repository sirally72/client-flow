import type { Client } from '@/types'
import { STATUS_LABEL } from '@/types'
import { Link } from 'wouter'
import { statusCounts, totalValue, formatCurrency, formatDate } from '@/utils/clients'

interface DashboardProps {
  clients: Client[]
}

export default function DashboardPage({ clients }: DashboardProps) {
  const counts = statusCounts(clients)
  const total = totalValue(clients)
  const recent = [...clients]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Dashboard</h1>
        <p className="text-token-text-secondary mt-1">
          Overview of your client pipeline. Manage clients on the Clients page.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="token-card p-6">
          <p className="text-xs font-semibold text-token-text-secondary uppercase">Total clients</p>
          <p className="text-2xl font-bold text-token-text">{clients.length}</p>
        </div>
        <div className="token-card p-6">
          <p className="text-xs font-semibold text-token-text-secondary uppercase">Pipeline value</p>
          <p className="text-2xl font-bold text-token-text">{formatCurrency(total)}</p>
        </div>
        <div className="token-card p-6">
          <p className="text-xs font-semibold text-token-text-secondary uppercase">Active clients</p>
          <p className="text-2xl font-bold text-token-text">
            {counts.find((c) => c.status === 'active')?.count ?? 0}
          </p>
        </div>
      </div>

      <div className="token-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-token-text">Pipeline by status</h3>
          <Link href="/clients" className="btn-secondary px-4 py-2 text-sm">
            Manage clients
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {counts.map((item) => (
            <div
              key={item.status}
              className="p-4 rounded-lg border border-token-border flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-medium text-token-text">{STATUS_LABEL[item.status]}</p>
                <p className="text-xs text-token-text-secondary">{item.count} client(s)</p>
              </div>
              <span className={`status-chip status-chip-${item.status}`}>
                {item.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="token-card">
        <h3 className="text-sm font-semibold text-token-text mb-4">Recently updated</h3>
        {recent.length === 0 ? (
          <p className="text-sm text-token-text-secondary">No clients yet. Add your first client.</p>
        ) : (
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
                  Status
                </th>
                <th className="pb-3 text-right text-xs font-semibold text-token-text-secondary uppercase">
                  Value
                </th>
                <th className="pb-3 text-left text-xs font-semibold text-token-text-secondary uppercase">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.map((client) => (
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
                  <td className="py-3">
                    <span className={`status-chip status-chip-${client.status}`}>
                      {STATUS_LABEL[client.status]}
                    </span>
                  </td>
                  <td className="py-3 text-sm text-right">{formatCurrency(client.value)}</td>
                  <td className="py-3 text-sm text-token-text-secondary">
                    {formatDate(client.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
