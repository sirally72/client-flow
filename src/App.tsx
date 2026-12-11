import { useCallback, useEffect, useState } from 'react'
import { Route, Switch } from 'wouter'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Layout } from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Directory from '@/pages/Directory'
import ClientDetail from '@/pages/ClientDetail'
import Export from '@/pages/Export'
import type { Client } from '@/types'
import { loadStoredClients, persistClients } from '@/utils/clients'

export default function App() {
  const [clients, setClients] = useState<Client[]>([])

  useEffect(() => {
    setClients(loadStoredClients())
  }, [])

  const saveClients = useCallback((next: Client[]) => {
    setClients(next)
  }, [])

  useEffect(() => {
    persistClients(clients)
  }, [clients])

  return (
    <ThemeProvider>
      <Layout>
        <Switch>
          <Route path="/">
            <Dashboard clients={clients} />
          </Route>
          <Route path="/clients">
            <Directory clients={clients} onChange={saveClients} />
          </Route>
          <Route path="/clients/:id">
            <ClientDetail clients={clients} onChange={saveClients} />
          </Route>
          <Route path="/export">
            <Export clients={clients} onImport={saveClients} />
          </Route>
        </Switch>
      </Layout>
    </ThemeProvider>
  )
}
