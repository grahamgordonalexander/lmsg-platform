from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Optional

from database import Guide, Bid, get_db, BidStatus
from schemas import GuideResponse, GuideStatusUpdate, BidCreate, BidResponse
from ws_manager import manager

router = APIRouter()


# ---------------------------------------------------------------------------
# Guide Endpoints
# ---------------------------------------------------------------------------

@router.get("/guides", response_model=List[GuideResponse])
def list_guides(city: Optional[str] = None, db: Session = Depends(get_db)):
    """Return available guides, optionally filtered by city."""
    query = db.query(Guide).filter(Guide.is_available == True)
    if city:
        query = query.filter(Guide.city == city)
    return query.all()


@router.put("/guides/{guide_id}/status", response_model=GuideResponse)
def update_guide_status(
    guide_id: int,
    payload: GuideStatusUpdate,
    db: Session = Depends(get_db),
):
    """Toggle a guide's online/offline availability."""
    guide = db.query(Guide).filter(Guide.id == guide_id).first()
    if not guide:
        raise HTTPException(status_code=404, detail="Guide not found")
    guide.is_available = payload.is_available
    db.commit()
    db.refresh(guide)
    return guide


# ---------------------------------------------------------------------------
# Bid Endpoints
# ---------------------------------------------------------------------------

@router.post("/bids", response_model=BidResponse, status_code=201)
async def create_bid(payload: BidCreate, db: Session = Depends(get_db)):
    """
    Submit a new bid for a city. Persists the bid in the DB and broadcasts
    it via WebSocket to all guides currently listening on that city channel.
    """
    bid = Bid(
        user_name=payload.user_name,
        city=payload.city,
        proposed_price=payload.proposed_price,
        duration_hours=payload.duration_hours,
        status=BidStatus.pending,
    )
    db.add(bid)
    db.commit()
    db.refresh(bid)

    # Broadcast to all connected guides in this city
    broadcast_payload = {
        "event": "new_bid",
        "id": bid.id,
        "user_name": bid.user_name,
        "city": bid.city,
        "proposed_price": bid.proposed_price,
        "duration_hours": bid.duration_hours,
        "status": bid.status,
    }
    await manager.broadcast_to_city(bid.city, broadcast_payload)

    return bid


@router.put("/bids/{bid_id}/accept", response_model=BidResponse)
async def accept_bid(bid_id: int, db: Session = Depends(get_db)):
    """Mark a bid as accepted and notify all city channel listeners."""
    bid = db.query(Bid).filter(Bid.id == bid_id).first()
    if not bid:
        raise HTTPException(status_code=404, detail="Bid not found")
    if bid.status != BidStatus.pending:
        raise HTTPException(status_code=400, detail=f"Bid is already {bid.status}")

    bid.status = BidStatus.accepted
    db.commit()
    db.refresh(bid)

    broadcast_payload = {
        "event": "bid_accepted",
        "id": bid.id,
        "city": bid.city,
        "status": bid.status,
    }
    await manager.broadcast_to_city(bid.city, broadcast_payload)

    return bid


# ---------------------------------------------------------------------------
# WebSocket Endpoint
# ---------------------------------------------------------------------------

@router.websocket("/ws/bids/{city}")
async def websocket_bid_feed(websocket: WebSocket, city: str):
    """
    Guides connect here to receive real-time bid notifications for their city.
    City names are case-sensitive — use the same casing as in the DB
    (e.g. 'Toronto', 'Tulum').
    """
    await manager.connect(websocket, city)
    try:
        # Send connection confirmation
        await websocket.send_json({
            "event": "connected",
            "city": city,
            "message": f"Listening for bids in {city}",
        })
        # Keep the connection alive; handle pings / client messages
        while True:
            data = await websocket.receive_text()
            # Echo pings back as pongs to keep the connection healthy
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket, city)
