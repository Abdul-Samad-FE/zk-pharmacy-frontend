# ZK Pharmacy Management System: Frontend

React 19, Vite, Ant Design 6, styled-components and TanStack Query.

**Status: Phase 1 (foundation).** The application shell, theme, sign-in screen, dashboard layout and read-only department list work. Sign-in is not connected yet.

## Setup

Requires Node.js 22.12 or newer.

```powershell
npm install
npm run dev
```

Open http://localhost:5173. Start the backend on port 8000 first; the dev server forwards `/api` to it. No `.env` file is needed for local development.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | Static checks |
| `npm test` | Tests |
| `npm run build` | Production build in `dist/` |

## Configuration

`VITE_API_BASE_URL` (default `/api/v1`) is read at build time. Set it to the full API URL when the API is on another domain. Values starting with `VITE_` are public.

## Structure

| Path | Purpose |
|---|---|
| `src/app/` | Providers, query client, routes |
| `src/components/` | Shared common, layout and feedback components |
| `src/features/<name>/` | One folder per feature: `api`, `hooks`, `components`, `pages` |
| `src/services/apiClient.js` | The only Axios instance, with interceptors |
| `src/styles/` | Design tokens and Ant Design theme |
| `src/constants/plannedModules.js` | Screens in the navigation that are not built yet |
