# Last Minute Guide — MVP Platform

> **Last Minute Guide** (`lastminutesexyguide.com`) is a high-end, real-time dating and nightlife tour guide marketplace for Canada & Mexico. Users place bids; available local guides accept them in real time via WebSocket.

---

## Architecture Overview

```
lmsg-platform/
├── backend/          # FastAPI · Python · SQLite · WebSockets
│   ├── main.py       # App entry point, CORS, startup
│   ├── database.py   # SQLAlchemy models (Guide, Bid) + seed data
│   ├── schemas.py    # Pydantic request/response schemas
│   ├── routes.py     # REST endpoints + WebSocket handler
│   ├── ws_manager.py # ConnectionManager — per-city WS broadcast
│   └── requirements.txt
└── frontend/         # Next.js 14 App Router · TypeScript · Tailwind CSS
    ├── app/
    │   ├── layout.tsx          # Global layout + SEO metadata
    │   ├── page.tsx            # Landing page + Bid Console
    │   └── guide/dashboard/
    │       └── page.tsx        # Guide dashboard + live WS feed
    └── lib/api.ts              # API helpers + shared types
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Python | 3.10+ |
| Node.js | 18+ |
| npm | 9+ |

---

## Quick Start — Run Both Servers

### 1. Backend (FastAPI)

```bash
cd lmsg-platform/backend

# Create & activate virtual environment
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server (hot-reload enabled)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be live at **http://localhost:8000**  
Interactive docs: **http://localhost:8000/docs**

---

### 2. Frontend (Next.js)

```bash
cd lmsg-platform/frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

The UI will be live at **http://localhost:3000**

---

### Run Concurrently (one terminal)

Install `concurrently` globally if you want a single command:

```bash
npm install -g concurrently

# From the lmsg-platform root:
concurrently \
  "cd backend && venv/bin/uvicorn main:app --reload --port 8000" \
  "cd frontend && npm run dev"
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/guides?city=Toronto` | List available guides (filter by city) |
| `POST` | `/api/bids` | Submit a bid → broadcasts via WebSocket |
| `PUT` | `/api/guides/{id}/status` | Toggle guide online/offline |
| `PUT` | `/api/bids/{id}/accept` | Accept a pending bid |
| `WS` | `/api/ws/bids/{city}` | Real-time bid feed for a city |

### Submit a Bid (POST /api/bids)

```json
{
  "user_name": "Alex",
  "city": "Toronto",
  "proposed_price": 250,
  "duration_hours": 3
}
```

### Toggle Guide Status (PUT /api/guides/1/status)

```json
{ "is_available": true }
```

---

## WebSocket Protocol

Connect to `ws://localhost:8000/api/ws/bids/{city}` where `city` is e.g. `Toronto`, `Tulum`, `Cancun`.

**Received events:**

```jsonc
// On connect
{ "event": "connected", "city": "Toronto", "message": "Listening for bids in Toronto" }

// New bid submitted by a user
{ "event": "new_bid", "id": 4, "user_name": "Alex", "city": "Toronto",
  "proposed_price": 250, "duration_hours": 3, "status": "pending" }

// A bid was accepted
{ "event": "bid_accepted", "id": 4, "city": "Toronto", "status": "accepted" }
```

Send `"ping"` to keep the connection alive — the server responds with `"pong"`.

---

## Cities Supported

| Canada | Mexico |
|--------|--------|
| Toronto | Mexico City |
| Vancouver | Tulum |
| Montreal | Cancun |
| Calgary | Playa del Carmen |

---

## Environment Variables

### Frontend (`frontend/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | FastAPI base URL |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:8000` | WebSocket base URL |

---

## Production Notes

- Replace SQLite with **PostgreSQL** for multi-instance deployments.
- Add **JWT authentication** before going live.
- Use a **Redis pub/sub** broker to scale WebSocket connections across multiple FastAPI workers.
- Deploy backend on **Railway / Render / Fly.io** and frontend on **Vercel**.
- Set `CORS allow_origins` in `backend/main.py` to your production domain.

---

© Last Minute Guide · lastminutesexyguide.com
