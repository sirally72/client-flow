import { useState } from 'react'
import type { Client } from '@/types'
import { Button } from '@/components/Button'
import { CopyButton } from '@/components/CopyButton'
import { Link } from 'wouter'

interface ExportProps {
  clients: Client[]
  onImport: (clients: Client[]) => void
}

export default function ExportPage({ clients, onImport }: ExportProps) {
  const [importResult, setImportResult] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const json = JSON.stringify(clients, null, 2)
  const fileName = `clients-${new Date().toISOString().slice(0, 10)}.json`

  const handleDownload = () => {
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string)
        if (!Array.isArray(parsed)) throw new Error('Expected a JSON array')
        const invalid = parsed.some(
          (item) =>
            !item ||
            typeof item.name !== 'string' ||
            typeof item.email !== 'string' ||
            typeof item.status !== 'string',
        )
        if (invalid) throw new Error('Invalid client records in file')
        if (
          !window.confirm(
            `Import ${parsed.length} client(s)? This will replace your current client list.`,
          )
        ) {
          return
        }
        onImport(parsed)
        e.target.value = ''
        setImportResult({ kind: 'success', message: `${parsed.length} client(s) imported.` })
      } catch (error) {
        setImportResult({
          kind: 'error',
          message: error instanceof Error ? error.message : 'Failed to import file.',
        })
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-token-text">Export &amp; Import</h1>
        <p className="text-token-text-secondary mt-1">
          Back up your client list as JSON or import a previously exported file. All data stays in
          your browser.
        </p>
      </div>

      {importResult && (
        <div
          className={`p-3 rounded-lg ${
            importResult.kind === 'success'
              ? 'bg-token-success/10 border border-token-success/30 text-token-success'
              : 'bg-token-danger/10 border border-token-danger/30 text-token-danger'
          }`}
        >
          <p className="text-sm">{importResult.message}</p>
        </div>
      )}

      <div className="token-card max-w-4xl">
        <div className="flex flex-wrap gap-3">
          <CopyButton text={json} onCopy={() => setCopied(true)} label={copied ? 'Copied!' : 'Copy JSON'} />
          <Button onClick={handleDownload} variant="primary">
            Download {fileName}
          </Button>
          <Link href="/" className="btn-secondary px-5 py-2.5 text-sm">
            Back to Dashboard
          </Link>
        </div>
        {copied && <p className="mt-3 text-xs text-token-success">✓ Copied to clipboard!</p>}
        <p className="text-xs text-token-text-secondary">
          {clients.length} client(s) &bull; {json.length.toLocaleString()} characters
        </p>
      </div>

      <div className="token-card max-w-4xl">
        <h3 className="text-sm font-semibold text-token-text mb-4">Import clients</h3>
        <p className="text-sm text-token-text-secondary mb-4">
          Select a JSON file previously exported from ClientFlow. Importing replaces your current list.
        </p>
        <input
          type="file"
          accept=".json"
          onChange={handleImportFile}
          className="input-field block"
        />
      </div>

      <div className="token-card max-w-4xl">
        <h3 className="text-sm font-semibold text-token-text mb-4">Client data (JSON)</h3>
        <div className="relative">
          <textarea
            value={json}
            readOnly
            className="input-field w-full min-h-[350px] font-mono text-xs p-4"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  )
}
