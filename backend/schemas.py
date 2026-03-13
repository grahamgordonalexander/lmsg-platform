from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class BidStatusEnum(str, Enum):
    pending = "pending"
    accepted = "accepted"
    expired = "expired"


# --- Guide Schemas ---
class GuideBase(BaseModel):
    name: str
    city: str
    country: str
    hourly_rate: float
    is_available: bool = False


class GuideCreate(GuideBase):
    pass


class GuideResponse(GuideBase):
    id: int

    class Config:
        from_attributes = True


class GuideStatusUpdate(BaseModel):
    is_available: bool


# --- Bid Schemas ---
class BidBase(BaseModel):
    user_name: str = Field(..., min_length=1)
    city: str
    proposed_price: float = Field(..., gt=0)
    duration_hours: float = Field(..., gt=0)


class BidCreate(BidBase):
    pass


class BidResponse(BidBase):
    id: int
    status: BidStatusEnum

    class Config:
        from_attributes = True


class BidBroadcast(BaseModel):
    """Payload sent over WebSocket to connected guides."""
    id: int
    user_name: str
    city: str
    proposed_price: float
    duration_hours: float
    status: str
