import { useCallback, useState } from 'react';
import Hero from '@/components/Hero';
import RideCard from '@/components/RideCard';
import BookingModal from '@/components/BookingModal';
import HowItWorks from '@/components/HowItWorks';
import type { Ride } from '@/lib/rides';
import { RIDES } from '@/lib/rides';
import type { SearchCriteria, AiInsight } from '@/components/Hero';

interface Query {
  text: string;
  criteria: SearchCriteria;
}

function parseQuery(text: string): {
  to?: string;
  bags?: number;
  cheapest?: boolean;
  fastest?: boolean;
  comfort?: boolean;
  today?: boolean;
  tomorrow?: boolean;
  morning?: boolean;
} {
  const t = text.toLowerCase();
  const cities = ['Karakol', 'Osh', 'Cholpon-Ata', 'Almaty', 'Naryn', 'Talas'];
  const to = cities.find((c) => t.includes(c.toLowerCase()));
  const bagsMatch = t.match(/(\d+)\s*(large\s*)?(bags?|luggage)/);
  return {
    to,
    bags: bagsMatch ? parseInt(bagsMatch[1], 10) : undefined,
    cheapest: t.includes('cheap'),
    fastest: t.includes('fast'),
    comfort: t.includes('comfort'),
    today: t.includes('today'),
    tomorrow: t.includes('tomorrow'),
    morning: t.includes('morning'),
  };
}

function rankRides(q: Query): { rides: Ride[]; highlight: Ride | null; banner: string } {
  const { criteria } = q;
  const parsed = parseQuery(q.text);
  const dest = parsed.to ?? (criteria.to !== criteria.from ? criteria.to : undefined);

  let pool = RIDES.filter((r) => r.to === dest);
  if (pool.length === 0) pool = RIDES.filter((r) => r.from === criteria.from);
  if (parsed.to === undefined && criteria.to !== criteria.from) {
    const byCriteria = RIDES.filter((r) => r.to === criteria.to);
    if (byCriteria.length > 0) pool = byCriteria;
  }
  if (criteria.type !== 'all') {
    const byType = pool.filter((r) => r.type === criteria.type);
    if (byType.length > 0) pool = byType;
  }
  if (parsed.bags !== undefined && parsed.bags >= 2) {
    const big = pool.filter((r) => r.luggageFriendly);
    if (big.length > 0) pool = big;
  }

  const scored = pool.map((r) => {
    let score = r.aiScore;
    if (parsed.cheapest) score -= r.priceUsd * 2;
    if (parsed.fastest) score += 20 - r.durationHours;
    if (parsed.comfort) score += r.type === 'shared' ? 12 : r.amenities.length * 2;
    if (parsed.morning && !r.fixedSchedule) score += 6; // dynamic = leaving soon
    // sooner departure gets a boost for "fastest"/"today"
    if (parsed.fastest || parsed.today) {
      const mins = r.fixedSchedule ? 240 : (r.departMinutesFromNow ?? 60);
      score += Math.max(0, 15 - mins / 20);
    }
    return { r, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const rides = scored.map((s) => s.r);
  const top = rides[0] ?? null;

  let banner = 'No matching rides found — try another destination or transport type.';
  if (top) {
    const bits: string[] = [];
    if (parsed.cheapest) bits.push(`at $${top.priceUsd.toFixed(2)} it is the lowest fare on this corridor`);
    else if (parsed.fastest) bits.push(`shortest travel time at ${top.durationHours}h`);
    else bits.push(`best overall match for your request`);
    if (!top.fixedSchedule && top.departureConfidence) {
      bits.push(
        `departs in ~${top.departMinutesFromNow} mins based on ${top.seatsFilled}/${top.totalSeats} seat occupancy (${top.departureConfidence}% confidence)`
      );
    } else {
      bits.push(`departs at ${top.departTime} from ${top.from}`);
    }
    if (parsed.bags !== undefined && parsed.bags >= 2 && top.luggageFriendly) bits.push('and fits extra luggage');
    banner = `${top.carrier} ${top.vehicle} from ${top.from} to ${top.to}, ${bits.join(', ')}.`;
  }

  return { rides, highlight: top, banner };
}

export default function App() {
  const [query, setQuery] = useState<Query | null>(null);
  const [result, setResult] = useState<{ rides: Ride[]; highlight: Ride | null; banner: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Ride | null>(null);

  const handleSearch = useCallback((text: string, criteria: SearchCriteria) => {
    const q = { text, criteria };
    setQuery(q);
    setLoading(true);
    setResult(null);
    // Simulated AI analysis pass
    window.setTimeout(() => {
      const ranked = rankRides(q);
      setResult(ranked);
      setLoading(false);
    }, 1400);
  }, []);

  const insight: AiInsight | null =
    result && query
      ? {
          banner: result.banner,
          matchCount: result.rides.length,
        }
      : null;

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 antialiased">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm12 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z" />
                <path d="M2 17V9h13l5 5v3h-2M2 17h2m6 0h4m-9-8H2m9 0h9" />
              </svg>
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-slate-900">SaparAI</p>
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">Smart Intercity Transit</p>
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live seat data
          </span>
        </div>
      </header>

      <Hero onSearch={handleSearch} loading={loading} insight={insight} />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {result && result.rides.length > 0
                ? `${result.rides.length} ride${result.rides.length === 1 ? '' : 's'} found`
                : 'Available Rides'}
            </h2>
            <p className="text-sm text-slate-500">
              {result
                ? 'Ranked by AI — the top card best matches your request.'
                : 'Live corridors from Bishkek — search above for AI-ranked results.'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {(result?.rides ?? RIDES).map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              highlighted={result?.highlight?.id === ride.id}
              onSelect={setSelected}
            />
          ))}
        </div>

        {result && result.rides.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-slate-200">
            <p className="font-semibold text-slate-700">No rides match that search yet.</p>
            <p className="mt-1 text-sm text-slate-500">Try another city pair or widen the transport type filter.</p>
          </div>
        )}
      </main>

      <HowItWorks />

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-xs text-slate-400">
          SaparAI — Smart Intercity Transit · Demo data for Bishkek, Karakol, Osh, Cholpon-Ata &amp; Almaty corridors
        </div>
      </footer>

      {selected && <BookingModal ride={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
