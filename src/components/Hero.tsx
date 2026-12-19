import { useEffect, useMemo, useRef, useState } from 'react';
import { BrainCircuit, Search, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { CITY_OPTIONS } from '@/lib/rides';
import type { TransportType } from '@/lib/rides';

export interface SearchCriteria {
  from: string;
  to: string;
  date: string;
  type: TransportType | 'all';
}

export interface AiInsight {
  banner: string;
  matchCount: number;
}

interface Props {
  onSearch: (q: string, criteria: SearchCriteria) => void;
  loading: boolean;
  insight: AiInsight | null;
}

const EXAMPLE_CHIPS = [
  'Bishkek to Karakol tomorrow morning with 2 large bags, cheapest',
  'Fastest ride from Bishkek to Osh today',
  'Comfortable weekend trip to Cholpon-Ata for 2 passengers',
];

const TYPE_OPTIONS: { value: TransportType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Types' },
  { value: 'bus', label: 'Official Bus' },
  { value: 'minibus', label: 'Minibus Sprinter' },
  { value: 'shared', label: 'Shared Ride' },
];

export default function Hero({ onSearch, loading, insight }: Props) {
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState('Bishkek');
  const [to, setTo] = useState('Karakol');
  const [date, setDate] = useState('');
  const [type, setType] = useState<TransportType | 'all'>('all');
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setDate(d.toISOString().slice(0, 10));
  }, []);

  const runSearch = (q: string) => {
    onSearch(q || `${from} to ${to}`, { from, to, date, type });
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const selectCityClass = useMemo(
    () =>
      'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100',
    []
  );

  return (
    <section className="relative overflow-hidden bg-slate-900 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(60rem 30rem at 15% -10%, rgba(45,212,191,0.25), transparent), radial-gradient(50rem 28rem at 90% 10%, rgba(99,102,241,0.35), transparent)',
        }}
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-300 ring-1 ring-emerald-400/30">
            <Sparkles className="h-3.5 w-3.5" />
            AI-powered transit aggregator
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Smart Intercity Travel
            <span className="block bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
              Powered by AI
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Compare scheduled station buses, dynamic minibuses, and shared rides in seconds.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <div className="rounded-2xl bg-white/95 p-3 shadow-2xl ring-1 ring-white/20 backdrop-blur">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-indigo-400">
                <BrainCircuit className="h-5 w-5 shrink-0 text-indigo-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && runSearch(query)}
                  placeholder="Ask SaparAI — e.g. Bishkek to Karakol tomorrow morning, cheapest"
                  className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                onClick={() => runSearch(query)}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Ask SaparAI
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
              {EXAMPLE_CHIPS.map((chip) => (
                <button
                  key={chip}
                  onClick={() => {
                    setQuery(chip);
                    runSearch(chip);
                  }}
                  disabled={loading}
                  className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className={selectCityClass}
              aria-label="From"
            >
              {CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className={selectCityClass}
              aria-label="To"
            >
              {CITY_OPTIONS.filter((c) => c !== from).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={selectCityClass}
              aria-label="Date"
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as TransportType | 'all')}
              className={selectCityClass}
              aria-label="Transport Type"
            >
              {TYPE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && (
          <div className="mx-auto mt-6 flex max-w-3xl items-center justify-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-emerald-200 ring-1 ring-emerald-400/30">
            <Loader2 className="h-4 w-4 animate-spin" />
            AI analyzing routes &amp; seat occupancy…
          </div>
        )}

        {insight && !loading && (
          <div className="mx-auto mt-6 max-w-3xl">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-3 text-left">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400/20">
                <BrainCircuit className="h-4 w-4 text-emerald-300" />
              </span>
              <p className="text-sm leading-relaxed text-emerald-100">
                <span className="font-semibold text-emerald-300">AI Pick: </span>
                {insight.banner}
              </p>
            </div>
          </div>
        )}

        <div ref={resultRef} className="scroll-mt-20" />
      </div>
      <div className="relative flex items-center justify-center pb-6 text-xs font-medium text-slate-400">
        <span className="flex items-center gap-1">
          Scroll to compare rides <ArrowRight className="h-3 w-3 rotate-90" />
        </span>
      </div>
    </section>
  );
}
