# ClientFlow

ClientFlow is a single-page client relationship and pipeline tracker built with React, TypeScript, and Tailwind CSS. It is a fully functional, client-side application: no backend, no paid APIs, no accounts — your data lives in browser localStorage and can be exported or restored as JSON at any time.

## Features

- **Dashboard** — client count, total pipeline value, active-client count, pipeline breakdown by status, and a recently updated table with links to client details.
- **Client directory** — searchable, filterable list of all clients with Add client and Delete actions.
- **Client detail** — full client view with inline editing (name, email, company, status, value, notes) and delete confirmation.
- **Export / import** — download your client list as JSON or import a previously exported file to restore data.
- **Validation** — client forms validate required name, valid email, company, and non-negative project value.
- **Persistence** — everything is saved to localStorage automatically; clear storage with one button.
- **Dark mode** — system-aware dark/light theme with a toggle, built on CSS design tokens.
- **Responsive** — works on mobile, tablet, and desktop.

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server (http://localhost:5173)
npm run dev

# Run the test suite
npx vitest run

# Type check and lint
npx tsc --noEmit
npx oxlint .

# Production build
npm run build
```

## Tech stack

- React 19 with TypeScript (strict)
- Vite
- Tailwind CSS
- wouter (client-side routing)
- Vitest (unit tests)
- oxlint (linting)

## Project structure

```
src/
  types/          # Shared types and constants (Client, ClientFormInput, statuses, labels)
  utils/          # clients.ts (validation, CRUD, filtering, totals), storage.ts (localStorage)
  pages/          # Dashboard, Directory (client list), ClientDetail, Export
  components/     # Button, Input, Select, ThemeProvider, CopyButton, Layout
  test/           # clients.test.ts — unit tests for validation, filtering, persistence
```

## License

MIT — see LICENSE.
