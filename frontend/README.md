# Devfusion

## Run (frontend + backend)

### Backend (Express API)

```bash
cd backend
npm install
npm run dev
```

API runs on `http://localhost:4000` (health: `/health`, API base: `/api`).

### Frontend (Vite)

```bash
cd ..
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## How they’re connected

- The frontend calls the API via `VITE_API_URL` (defaults to `/api`).
- Vite proxies `/api` → `http://localhost:4000` in development, so requests are same-origin from the browser.
- The backend CORS allowlist is controlled via `CLIENT_ORIGIN` (comma-separated). For local dev it defaults to `http://localhost:5173`.
