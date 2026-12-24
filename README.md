# ZK Pharmacy Management System: Frontend

React 19, Vite, Ant Design 6, styled-components and TanStack Query.

**Status: 0.5.0.** Sign-in, users, roles and permissions, settings, products, stock, movement history, dashboard, alerts, reports and activity history work. Sales screens do not exist yet.

## Setup

Requires Node.js 22.12 or newer.

```powershell
npm install
npm run dev
```

Open http://localhost:5173. Start the backend on port 8000 first; the dev server forwards `/api` to it. Use `localhost`, not `127.0.0.1`: the API accepts sign-in only from the exact address in its `FRONTEND_URL`. No `.env` file is needed for local development.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | Static checks |
| `npm test` | Tests |
| `npm run build` | Production build in `dist/` |

## Configuration

`VITE_API_BASE_URL` (default `/api/v1`) is read at build time. Set it to the full API URL when the API is on another domain. Values starting with `VITE_` are public.

## Sign-in

The JWT access token stays in memory (`src/services/apiClient.js`) and is never written to browser storage. When it expires, the client renews it once with the HttpOnly refresh cookie and repeats the request. `useAuth()` gives the current user and `can('permission')`. Hiding a button is only a convenience: the API makes the decision.

## Structure

| Path | Purpose |
|---|---|
| `src/app/` | Providers, query client, routes |
| `src/components/` | Shared common, layout and feedback components |
| `src/features/<name>/` | One folder per feature: `api`, `hooks`, `components`, `pages` |
| `src/services/apiClient.js` | The only Axios instance, with interceptors |
| `src/styles/` | Design tokens and Ant Design theme |
| `src/constants/plannedModules.js` | Screens in the navigation that are not built yet |
