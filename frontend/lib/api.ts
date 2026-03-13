export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8000";

export interface Guide {
  id: number;
  name: string;
  city: string;
  country: string;
  hourly_rate: number;
  is_available: boolean;
}

export interface Bid {
  id: number;
  user_name: string;
  city: string;
  proposed_price: number;
  duration_hours: number;
  status: "pending" | "accepted" | "expired";
}

export interface BidPayload {
  user_name: string;
  city: string;
  proposed_price: number;
  duration_hours: number;
}

export interface WsBidEvent extends Bid {
  event: "new_bid" | "bid_accepted" | "connected";
  message?: string;
}

// --- API helpers ---

export async function fetchGuides(city?: string): Promise<Guide[]> {
  const url = city
    ? `${API_BASE}/api/guides?city=${encodeURIComponent(city)}`
    : `${API_BASE}/api/guides`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch guides");
  return res.json();
}

export async function submitBid(payload: BidPayload): Promise<Bid> {
  const res = await fetch(`${API_BASE}/api/bids`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Failed to submit bid");
  }
  return res.json();
}

export async function acceptBid(bidId: number): Promise<Bid> {
  const res = await fetch(`${API_BASE}/api/bids/${bidId}/accept`, {
    method: "PUT",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Failed to accept bid");
  }
  return res.json();
}

export async function updateGuideStatus(
  guideId: number,
  is_available: boolean
): Promise<Guide> {
  const res = await fetch(`${API_BASE}/api/guides/${guideId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_available }),
  });
  if (!res.ok) throw new Error("Failed to update guide status");
  return res.json();
}
