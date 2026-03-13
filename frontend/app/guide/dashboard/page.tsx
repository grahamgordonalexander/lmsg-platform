"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  fetchGuides,
  updateGuideStatus,
  acceptBid,
  WS_BASE,
  type Guide,
  type WsBidEvent,
} from "@/lib/api";

// Demo guide ID stored in localStorage for MVP (no auth yet)
const DEMO_GUIDE_ID_KEY = "lmsg_guide_id";

type BidCard = WsBidEvent & { isNew?: boolean };

type WsStatus = "disconnected" | "connecting" | "connected" | "error";

export default function GuideDashboardPage() {
  const [guide, setGuide] = useState<Guide | null>(null);
  const [allGuides, setAllGuides] = useState<Guide[]>([]);
  const [bids, setBids] = useState<BidCard[]>([]);
  const [wsStatus, setWsStatus] = useState<WsStatus>("disconnected");
  const [acceptingId, setAcceptingId] = useState<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const pingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // ---------- Load guides & pick a demo guide ----------
  useEffect(() => {
    fetchGuides()
      .then((guides) => {
        setAllGuides(guides);
        const savedId = localStorage.getItem(DEMO_GUIDE_ID_KEY);
        const found = savedId
          ? guides.find((g) => g.id === Number(savedId)) ?? guides[0]
          : guides[0];
        if (found) {
          setGuide(found);
          localStorage.setItem(DEMO_GUIDE_ID_KEY, String(found.id));
        }
      })
      .catch(console.error);
  }, []);

  // ---------- WebSocket connection ----------
  const connectWs = useCallback((city: string) => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setWsStatus("connecting");
    const ws = new WebSocket(`${WS_BASE}/api/ws/bids/${encodeURIComponent(city)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      pingInterval.current = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 25000);
    };

    ws.onmessage = (e) => {
      try {
        const data: WsBidEvent = JSON.parse(e.data);
        if (data.event === "new_bid") {
          setBids((prev) => [{ ...data, isNew: true }, ...prev].slice(0, 20));
          // Remove animation flag after it plays
          setTimeout(() => {
            setBids((prev) =>
              prev.map((b) => (b.id === data.id ? { ...b, isNew: false } : b))
            );
          }, 500);
        } else if (data.event === "bid_accepted") {
          setBids((prev) =>
            prev.map((b) =>
              b.id === data.id ? { ...b, status: "accepted" } : b
            )
          );
        }
      } catch {}
    };

    ws.onerror = () => setWsStatus("error");
    ws.onclose = () => {
      setWsStatus("disconnected");
      if (pingInterval.current) clearInterval(pingInterval.current);
    };
  }, []);

  const disconnectWs = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    if (pingInterval.current) clearInterval(pingInterval.current);
    setWsStatus("disconnected");
  }, []);

  // ---------- Online toggle ----------
  const handleToggle = async () => {
    if (!guide) return;
    const next = !guide.is_available;
    try {
      const updated = await updateGuideStatus(guide.id, next);
      setGuide(updated);
      if (next) {
        connectWs(updated.city);
      } else {
        disconnectWs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ---------- Switch active guide (demo helper) ----------
  const handleSwitchGuide = (g: Guide) => {
    disconnectWs();
    setBids([]);
    setGuide(g);
    localStorage.setItem(DEMO_GUIDE_ID_KEY, String(g.id));
  };

  // ---------- Accept bid ----------
  const handleAccept = async (bidId: number) => {
    setAcceptingId(bidId);
    try {
      await acceptBid(bidId);
      setBids((prev) =>
        prev.map((b) => (b.id === bidId ? { ...b, status: "accepted" } : b))
      );
    } catch (err) {
      console.error(err);
    } finally {
      setAcceptingId(null);
    }
  };

  // ---------- Cleanup on unmount ----------
  useEffect(() => () => disconnectWs(), [disconnectWs]);

  const wsIndicator: Record<WsStatus, { color: string; label: string }> = {
    disconnected: { color: "bg-gray-600", label: "Offline" },
    connecting: { color: "bg-yellow-500 animate-pulse", label: "Connecting…" },
    connected: { color: "bg-emerald-500 animate-pulse", label: "Live Feed Active" },
    error: { color: "bg-rose-500", label: "Connection Error" },
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
        <Link href="/" className="text-xl font-bold tracking-tight">
          <span className="text-rose-500">LM</span>Guide
        </Link>
        <div className="flex items-center gap-3">
          <div
            className={`w-2 h-2 rounded-full ${wsIndicator[wsStatus].color}`}
          />
          <span className="text-xs text-gray-400">{wsIndicator[wsStatus].label}</span>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight mb-1">Guide Dashboard</h1>
          <p className="text-gray-500 text-sm">
            Go online to start receiving live bid notifications in your city.
          </p>
        </div>

        {/* Guide selector (demo) */}
        {allGuides.length > 0 && (
          <div className="mb-8 p-5 bg-[#161616] border border-white/8 rounded-2xl">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
              Demo: Select Your Guide Profile
            </p>
            <div className="flex flex-wrap gap-2">
              {allGuides.map((g) => (
                <button
                  key={g.id}
                  onClick={() => handleSwitchGuide(g)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    guide?.id === g.id
                      ? "bg-rose-600 text-white"
                      : "bg-[#222] text-gray-400 hover:text-white hover:bg-[#2a2a2a]"
                  }`}
                >
                  {g.name} · {g.city}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Profile card + toggle */}
        {guide && (
          <div className="mb-8 p-6 bg-[#161616] border border-white/8 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 font-bold text-lg">
                  {guide.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-white">{guide.name}</p>
                  <p className="text-xs text-gray-500">
                    {guide.city}, {guide.country} · ${guide.hourly_rate}/hr
                  </p>
                </div>
              </div>
            </div>

            {/* Toggle */}
            <div className="flex flex-col items-center sm:items-end gap-2">
              <button
                onClick={handleToggle}
                className={`relative w-64 h-16 rounded-xl font-black text-sm tracking-widest uppercase transition-all duration-300 ${
                  guide.is_available
                    ? "bg-rose-600 text-white"
                    : "bg-[#222] text-gray-400 hover:bg-[#2a2a2a]"
                }`}
                style={guide.is_available ? { boxShadow: "0 0 24px rgba(244,63,94,0.4)" } : {}}
              >
                {guide.is_available ? "��  Available Now" : "⚫  Go Online"}
              </button>
              <p className="text-xs text-gray-600">
                {guide.is_available
                  ? `Receiving bids for ${guide.city}`
                  : "Toggle to start receiving bids"}
              </p>
            </div>
          </div>
        )}

        {/* Live bid feed */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Live Bid Feed
              {bids.length > 0 && (
                <span className="ml-2 text-xs font-normal text-gray-500">
                  {bids.filter((b) => b.status === "pending").length} pending
                </span>
              )}
            </h2>
            {bids.length > 0 && (
              <button
                onClick={() => setBids([])}
                className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {bids.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[#161616] border border-white/5 rounded-2xl text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium mb-1">No bids yet</p>
              <p className="text-gray-600 text-sm">
                {guide?.is_available
                  ? "Waiting for bids in " + guide.city + "…"
                  : "Go online to start receiving bid notifications"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bids.map((bid) => (
                <div
                  key={bid.id}
                  className={`p-5 bg-[#161616] border rounded-xl transition-all duration-300 ${
                    bid.status === "accepted"
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : bid.isNew
                      ? "border-rose-500/50"
                      : "border-white/8"
                  }`}
                  style={bid.isNew ? { animation: "slideInFromRight 0.4s ease-out" } : {}}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                            bid.status === "accepted"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                          }`}
                        >
                          {bid.status === "accepted" ? "✓ Accepted" : "● Pending"}
                        </span>
                        <span className="text-xs text-gray-600">Bid #{bid.id}</span>
                      </div>

                      <p className="font-semibold text-white mb-1">
                        {bid.user_name}
                        <span className="font-normal text-gray-400"> from {bid.city}</span>
                      </p>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-rose-400 font-bold text-lg">
                          ${bid.proposed_price}
                        </span>
                        <span className="text-gray-500">
                          {bid.duration_hours}h
                        </span>
                        <span className="text-gray-600 text-xs">
                          ≈ ${(bid.proposed_price / bid.duration_hours).toFixed(0)}/hr
                        </span>
                      </div>
                    </div>

                    {bid.status === "pending" && (
                      <button
                        onClick={() => handleAccept(bid.id)}
                        disabled={acceptingId === bid.id}
                        className="shrink-0 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-900 disabled:cursor-not-allowed text-white font-bold px-5 py-3 rounded-lg text-sm tracking-wider uppercase transition-all"
                        style={{ boxShadow: "0 0 12px rgba(244,63,94,0.3)" }}
                      >
                        {acceptingId === bid.id ? "…" : "Accept"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
