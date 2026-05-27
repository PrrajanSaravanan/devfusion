# Devfusion

A freelance marketplace platform connecting clients and freelancers, with AI assistance, skill challenges, mentorship, and a community feed.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite, TanStack Router, Tailwind CSS, shadcn/ui |
| Backend | Express (TypeScript), MongoDB (Mongoose), JWT auth |
| AI | Integrated AI assistant (`/api/ai`) |
| Deploy | Frontend → Vercel, Backend → Render |

## Project Structure

```
devfusion/
├── frontend/   # Vite React SPA
└── backend/    # Express REST API
```

## Local Development

### Prerequisites

- Node.js >= 20
- A MongoDB Atlas URI (or local MongoDB)

### Backend

```bash
cd backend
cp .env.example .env   # fill in MONGODB_URI and token secrets
npm install
npm run dev            # runs on http://localhost:4000
```

### Frontend

```bash
cd frontend
cp .env.example .env   # optional for local dev (proxy handles /api)
npm install
npm run dev            # runs on http://localhost:5173
```

The Vite dev server proxies `/api` → `http://localhost:4000`, so no CORS config is needed locally.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | JWT access token secret (min 32 chars) |
| `REFRESH_TOKEN_SECRET` | JWT refresh token secret (min 32 chars) |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins |
| `PORT` | Server port (default `4000`) |

### Frontend (`frontend/.env`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL (omit locally; Vite proxy handles it) |

## Key Features

- **Marketplace** — browse and apply to freelance projects
- **Client portal** — post projects, review proposals, hire freelancers
- **Freelancer dashboard** — proposals, contracts, earnings, portfolio
- **Skill challenges** — timed assessments to verify skills
- **Mentorship** — connect with mentors
- **Community** — posts and discussions
- **AI assistant** — built-in AI chat for guidance
- **Messaging** — real-time workspace per contract

## Deployment

- **Backend** — Render (see `backend/render.yaml`). Set env vars in the Render dashboard.
- **Frontend** — Vercel. Set `VITE_API_URL` to the Render backend URL in Vercel's environment settings.

Production URLs:
- Frontend: `https://devfusion-q2i6.vercel.app`
- Backend: `https://devfusion-0j0l.onrender.com`