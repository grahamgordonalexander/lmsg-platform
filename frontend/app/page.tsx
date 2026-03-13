"use client";

import { useState } from "react";
import Link from "next/link";
import { submitBid, type BidPayload, type Bid } from "@/lib/api";

const CITIES: Record<string, string[]> = {
  Canada: ["Toronto", "Vancouver", "Montreal", "Calgary"],
  Mexico: ["Mexico City", "Tulum", "Cancun", "Playa del Carmen"],
};

export default function HomePage() {
  const [form, setForm] = useState<BidPayload>({
    user_name: "",
    city: "Toronto",
    proposed_price: 0,
    duration_hours: 2,
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Bid | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setResult(null);
    try {
      const bid = await submitBid(form);
      setResult(bid);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5">
        <span className="text-xl font-bold tracking-tight">
          <span className="text-rose-500">LM</span>Guide
        </span>
        <Link
          href="/guide/dashboard"
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          Guide Portal →
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-screen px-6 pt-20 pb-12 text-center overflow-hidden">
        {/* Glow backdrop */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium tracking-widest uppercase mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            Live Now · Canada &amp; Mexico
          </div>

          <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none mb-6">
            Stop Swiping.
            <br />
            <span className="text-rose-500">Place a Bid.</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-4 leading-relaxed">
            The world&apos;s first real-time bidding platform for premium nightlife
            guides. Post your price, pick your city — a high-end local guide
            accepts in real time.
          </p>

          <p className="text-sm text-gray-600 mb-12">
            Toronto · Vancouver · Mexico City · Tulum · Cancun
          </p>

          {/* Bid Console */}
          <div className="w-full max-w-lg mx-auto">
            <div className="bg-[#161616] border border-white/10 rounded-2xl p-8" style={{boxShadow: "0 0 24px rgba(244,63,94,0.12)"}}>
              <h2 className="text-lg font-semibold text-white mb-1">Bid Console</h2>
              <p className="text-sm text-gray-500 mb-6">
                Your bid goes live instantly to available guides in your city.
              </p>

              {result ? (
                <div className="text-center py-6">
                  <div className="w-16 h-16 rounded-full bg-rose-500/15 border border-rose-500/40 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-white font-semibold text-lg mb-1">Bid #{result.id} is live!</p>
                  <p className="text-gray-400 text-sm mb-2">
                    ${result.proposed_price} · {result.duration_hours}h · {result.city}
                  </p>
                  <p className="text-gray-500 text-xs mb-6">
                    Guides in {result.city} are being notified right now.
                  </p>
                  <button
                    onClick={() => setResult(null)}
                    className="text-rose-500 text-sm hover:text-rose-400 transition-colors"
                  >
                    Place another bid →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex"
                      value={form.user_name}
                      onChange={(e) => setForm((f) => ({ ...f, user_name: e.target.value }))}
                      className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-rose-500/60 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      City
                    </label>
                    <select
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-rose-500/60 transition-colors"
                    >
                      {Object.entries(CITIES).map(([country, cities]) => (
                        <optgroup key={country} label={`── ${country} ──`}>
                          {cities.map((city) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                        Your Bid ($)
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                        <input
                          type="number"
                          required
                          min={50}
                          step={10}
                          placeholder="200"
                          value={form.proposed_price || ""}
                          onChange={(e) => setForm((f) => ({ ...f, proposed_price: Number(e.target.value) }))}
                          className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg pl-7 pr-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-rose-500/60 transition-colors"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                        Hours
                      </label>
                      <select
                        value={form.duration_hours}
                        onChange={(e) => setForm((f) => ({ ...f, duration_hours: Number(e.target.value) }))}
                        className="w-full bg-[#1e1e1e] border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-rose-500/60 transition-colors"
                      >
                        {[1, 2, 3, 4, 5, 6].map((h) => (
                          <option key={h} value={h}>{h}h</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {error && (
                    <p className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-4 py-3">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-rose-600 hover:bg-rose-500 disabled:bg-rose-900 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-sm tracking-wider uppercase transition-all duration-200 mt-2"
                    style={{boxShadow: "0 0 24px rgba(244,63,94,0.35)"}}
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        Broadcasting Bid...
                      </span>
                    ) : "Place Bid Now →"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Set Your Bid", desc: "Pick your city, your budget, and how many hours you want. No algorithms, no swiping." },
              { step: "02", title: "Guides See It Live", desc: "Your bid is instantly broadcast to available guides in your city via real-time WebSocket." },
              { step: "03", title: "Get Matched", desc: "The first guide to accept your bid wins. You get notified immediately. The experience begins." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="bg-[#161616] border border-white/8 rounded-2xl p-6">
                <span className="text-4xl font-black text-rose-500/30 mb-4 block">{step}</span>
                <h3 className="text-lg font-semibold mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-white/5 text-center">
        <p className="text-gray-600 text-xs">
          © {new Date().getFullYear()} Last Minute Guide · lastminutesexyguide.com · Canada &amp; Mexico
        </p>
      </footer>
    </div>
  );
}
