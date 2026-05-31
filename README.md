# MenuQR — Restaurant SaaS Customer Frontend

A production-ready Next.js frontend for the multi-tenant Restaurant QR-menu
platform. It serves **two audiences from one app**:

1. **Restaurant Owners / staff** — an authenticated dashboard to manage the
   restaurant, menu, tables, QR codes, and staff.
2. **Public customers** — an unauthenticated, mobile-first menu reached by
   scanning a QR code (no login).

It talks to the existing NestJS backend (`../backend_api`) and follows its DTOs,
permissions, response envelopes, and business rules exactly — no invented
endpoints.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui**-style components (hand-authored primitives)
- **TanStack React Query** — all server state
- **Redux Toolkit** — client auth state (token mirror + bootstrap)
- **React Hook Form** + **Zod** — typed, validated forms
- **Axios** — API client with auth + 401 interceptors
- **sonner** — toast notifications

## Getting started

1. Make sure the backend is running (default `http://localhost:3000`).
2. Configure the API URL (copy and edit if needed):

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Default | Purpose |
   |---|---|---|
   | `NEXT_PUBLIC_API_URL` | `http://localhost:3000/api` | Backend base URL (incl. `/api`). |
   | `NEXT_PUBLIC_BACKEND_ORIGIN` | `http://localhost:3000` | Origin serving uploaded images (`/uploads/*`). |

3. The backend dev server already uses port 3000, so run this app on another
   port:

   ```bash
   npm run dev -- -p 4000
   # open http://localhost:4000
   ```

> Note: backend QR codes encode `PUBLIC_MENU_URL/menu/<slug>`. Set the backend's
> `PUBLIC_MENU_URL` to this app's origin (e.g. `http://localhost:4000`) so scanned
> codes resolve to these pages.

## Scripts

| Command | Action |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Routes

**Public**
- `/` — marketing home (hero, features, showcase, owner login CTA)
- `/login` — restaurant owner sign in
- `/menu/[slug]` — public menu (search + category filter + item detail)
- `/menu/[slug]/items/[itemSlug]` — single item detail (deep link)
- `/t/[qrToken]` — resolves a scanned **table** QR → redirects to its menu

**Protected dashboard** (auth-guarded, role-aware)
- `/dashboard` — overview + stats
- `/dashboard/restaurant` — restaurant profile (edit: OWNER)
- `/dashboard/users` — staff management (read: OWNER/ADMIN, write: OWNER)
- `/dashboard/categories` — categories CRUD
- `/dashboard/menu-items` — menu items CRUD + image upload + filters
- `/dashboard/tables` — tables CRUD + regenerate QR
- `/dashboard/qr-codes` — main + per-table QR generation/download
- `/profile`, `/settings` — account & preferences

## Architecture

Feature-based, with a shared foundation:

```
app/                     # routes (App Router); (dashboard) route group is auth-guarded
components/
  ui/                    # shadcn/ui-style primitives (button, dialog, table, form, …)
  common/                # DataTable, Pagination, SearchInput, ConfirmDialog,
                         # FormModal, LoadingSkeleton, EmptyState, PageHeader
  layout/                # dashboard shell, sidebar, header, nav config
features/                # one folder per domain: api.ts, hooks.ts, schema.ts, components/
  auth/ restaurant/ users/ categories/ menu-items/ tables/ qr-codes/ public-menu/
lib/
  api/                   # axios client, token store, error helpers, envelope unwrap
  query-client.ts        # React Query config
  query-keys.ts          # centralised query keys
  utils.ts               # cn, price/date formatting, image URL resolution
providers/               # Redux + React Query + Toaster
store/                   # Redux Toolkit auth slice + typed hooks
types/                   # API envelope + domain models (mirror the backend)
```

### Backend contract notes baked in

- **Response envelope** — most endpoints return `{ success, message, status, error, data }`;
  `/restaurants` returns the **raw** object; `unwrap()` handles both.
- **Pagination** — `{ items, meta: { total, page, limit } }`; non-paginated lists
  return `{ items }`.
- **Prices** are integers in the smallest currency unit (cents). The UI converts
  to/from major units (`formatPrice`, `toMinorUnits`).
- **Roles** — `OWNER`, `ADMIN`, `STAFF`, `VIEWER`. UI gating (`RoleGate`) mirrors the
  backend `@Roles()` rules so the UI never offers actions the API would reject:
  - write menu/categories/tables, QR, uploads → OWNER/ADMIN
  - delete + manage staff + edit restaurant → OWNER
- **Auth** — 15-minute access token (no refresh). Stored in `localStorage`,
  attached by an Axios request interceptor; a 401 clears it and redirects to
  `/login`.
- **Images** — created via the dedicated Uploads endpoints (`POST /uploads/image/:id`,
  field `file`); `PATCH /menu-items` ignores images, matching the backend.
- **Table QR regeneration** uses `POST /tables/:id/regenerate-qr` (single-wrapped)
  rather than the double-wrapped `/qr-codes/...` variant.

Platform-admin endpoints are intentionally **out of scope** (the feature set is
Restaurant Owner + Public Customer only).
