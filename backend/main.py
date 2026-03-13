import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routes import router

app = FastAPI(
    title="Last Minute Guide API",
    description="Real-time bid engine for Last Minute Guide — premium nightlife & dating in Canada and Mexico.",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS — reads FRONTEND_URL from env in production, falls back to localhost
# ---------------------------------------------------------------------------
_frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        _frontend_url,
        "https://lastminutesexyguide.com",
        "https://www.lastminutesexyguide.com",
        f"http://72.61.75.234",
        f"http://72.61.75.234:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Startup: initialise DB tables and seed sample guides
# ---------------------------------------------------------------------------
@app.on_event("startup")
def on_startup():
    init_db()


# ---------------------------------------------------------------------------
# Mount all routes under /api
# ---------------------------------------------------------------------------
app.include_router(router, prefix="/api")


@app.get("/")
def health():
    return {"status": "ok", "service": "Last Minute Guide API"}
