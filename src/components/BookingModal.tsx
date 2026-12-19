import { useMemo, useState } from 'react';
import { X, Armchair, Package, Loader2, CheckCircle2, Download, BrainCircuit, AlertTriangle } from 'lucide-react';
import type { Booking, Ride } from '@/lib/rides';
import { formatKgs, seatMapFor, seatCount } from '@/lib/rides';
import { saveBooking } from '@/lib/supabase';
import { TRANSPORT_LABEL } from '@/lib/format';

interface Props {
  ride: Ride;
  onClose: () => void;
}

function generateRef(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `SPR-${s}`;
}

// Deterministic 25x25 grid QR-style placeholder (not scannable, visual only)
function QrGraphic({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    const rand = () => {
      h = (h * 1103515245 + 12345) >>> 0;
      return (h >>> 16) / 65536;
    };
    const grid: boolean[][] = [];
    for (let r = 0; r < 25; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < 25; c++) row.push(rand() > 0.5);
      grid.push(row);
    }
    // finder patterns (three corners)
    const finder = (or: number, oc: number) => {
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < 7; c++) {
          const edge = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[or + r][oc + c] = edge || inner;
        }
    };
    finder(0, 0);
    finder(0, 18);
    finder(18, 0);
    return grid;
  }, [seed]);

  return (
    <div className="grid grid-cols-25 gap-0 rounded-lg bg-white p-2 ring-1 ring-slate-200" style={{ gridTemplateColumns: 'repeat(25, 1fr)', width: 150, height: 150 }}>
      {cells.flatMap((row, r) =>
        row.map((on, c) => (
          <div key={`${r}-${c}`} className={on ? 'bg-slate-900' : 'bg-white'} style={{ aspectRatio: '1' }} />
        ))
      )}
    </div>
  );
}

export default function BookingModal({ ride, onClose }: Props) {
  const map = useMemo(() => seatMapFor(ride), [ride]);
  const totalSeats = useMemo(() => seatCount(map), [map]);
  const [seat, setSeat] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phase, setPhase] = useState<'choose' | 'confirming' | 'done'>('choose');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [cloudError, setCloudError] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const rows = Array.from({ length: map.rows }, (_, i) => i + 1);
  const cols = Array.from({ length: map.cols }, (_, i) => i);
  const seatLabel = (r: number, ci: number) => `${r}${String.fromCharCode(65 + ci)}`;

  const confirm = async () => {
    if (!seat || !name.trim()) return;
    setPhase('confirming');
    const ref = generateRef();
    let saved = false;
    const { error } = await saveBooking({
      booking_ref: ref,
      ride_id: ride.id,
      carrier: ride.carrier,
      origin: ride.from,
      destination: ride.to,
      transport_type: ride.type,
      departure_time: new Date().toISOString(),
      seat_number: seat,
      passenger_name: name.trim(),
      price_usd: ride.priceUsd,
      price_kgs: formatKgs(ride.priceUsd, ride.kgsRate),
    });
    if (!error) saved = true;
    else setCloudError(true);

    setBooking({
      bookingRef: ref,
      ride,
      seat,
      passengerName: name.trim(),
      departTime: ride.fixedSchedule ? ride.departTime : `~${ride.departMinutesFromNow ?? 30} min from now`,
      arriveTime: ride.arriveTime,
      priceUsd: ride.priceUsd,
      priceKgs: formatKgs(ride.priceUsd, ride.kgsRate),
      savedToCloud: saved,
    });
    setPhase('done');
  };

  const download = () => {
    if (!booking) return;
    const lines = [
      'SaparAI — Smart Intercity Transit',
      '=================================',
      `Booking Ref: ${booking.bookingRef}`,
      `Passenger: ${booking.passengerName}`,
      `Route: ${booking.ride.from} -> ${booking.ride.to}`,
      `Carrier: ${booking.ride.carrier} (${TRANSPORT_LABEL[booking.ride.type]})`,
      `Departure: ${booking.departTime}`,
      `Seat: ${booking.seat}`,
      `Price: $${booking.priceUsd.toFixed(2)} / ${booking.priceKgs} KGS`,
    ].join('\n');
    const blob = new Blob([lines], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SaparAI-${booking.bookingRef}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {phase === 'done' ? 'Your Boarding Pass' : 'Select Seat & Book'}
            </h3>
            <p className="text-xs text-slate-500">
              {ride.from} → {ride.to} · {ride.carrier}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {phase !== 'done' ? (
          <div className="px-5 py-5">
            <div className="mb-4 flex items-center justify-between text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Armchair className="h-4 w-4 text-indigo-500" /> Available
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-slate-300" /> Taken
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4 text-amber-500" /> Luggage
              </span>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                <span>Front</span>
                <span className="h-4 w-8 rounded-l-full bg-slate-300" aria-hidden />
              </div>
              <div className="mx-auto flex w-fit flex-col gap-2">
                {rows.map((r) => (
                  <div key={r} className="flex items-center gap-2">
                    {cols.map((ci) => {
                      const id = seatLabel(r, ci);
                      const isTaken = map.taken.includes(id);
                      const isLuggage = map.luggageCells.includes(id);
                      const isSel = seat === id;
                      return (
                        <div key={id} className="flex items-center gap-2">
                          <button
                            disabled={isTaken || isLuggage}
                            onClick={() => setSeat(id)}
                            aria-label={`Seat ${id}`}
                            className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold transition ${
                              isLuggage
                                ? 'cursor-not-allowed bg-amber-100 text-amber-600'
                                : isTaken
                                  ? 'cursor-not-allowed bg-slate-300 text-slate-500'
                                  : isSel
                                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-200 scale-105'
                                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-emerald-400 hover:text-emerald-600'
                            }`}
                          >
                            {isLuggage ? <Package className="h-4 w-4" /> : id}
                          </button>
                          {ci + 1 === map.aisleAfterCol && <span className="w-5" aria-hidden />}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="pax" className="text-sm font-semibold text-slate-700">
                Passenger name
              </label>
              <input
                id="pax"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aigerim Toktogulova"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
              <span className="text-slate-500">
                Seat: <span className="font-bold text-slate-800">{seat ?? '—'}</span>
              </span>
              <span className="font-bold text-slate-900">
                ${ride.priceUsd.toFixed(2)}{' '}
                <span className="font-medium text-slate-400">≈ {formatKgs(ride.priceUsd, ride.kgsRate)} KGS</span>
              </span>
            </div>

            <button
              onClick={confirm}
              disabled={!seat || !name.trim() || phase === 'confirming'}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {phase === 'confirming' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating pass…
                </>
              ) : (
                'Confirm & Generate Pass'
              )}
            </button>
            <p className="mt-2 text-center text-xs text-slate-400">
              {totalSeats - map.taken.length - map.luggageCells.length} seats still open on this ride
            </p>
          </div>
        ) : (
          booking && (
            <div className="px-5 py-5">
              <div className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
                <div className="flex items-center justify-between bg-slate-900 px-5 py-4 text-white">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="h-5 w-5 text-emerald-300" />
                    <span className="font-bold">SaparAI Pass</span>
                  </div>
                  <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    Confirmed
                  </span>
                </div>
                <div className="flex gap-4 bg-white p-5">
                  <QrGraphic seed={booking.bookingRef} />
                  <div className="min-w-0 flex-1 space-y-2 text-sm">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">Booking Ref</p>
                      <p className="font-mono text-base font-bold text-slate-900">{booking.bookingRef}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-400">Passenger</p>
                      <p className="font-semibold text-slate-800">{booking.passengerName}</p>
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Route</p>
                        <p className="font-semibold text-slate-800">
                          {booking.ride.from} → {booking.ride.to}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Seat</p>
                        <p className="font-semibold text-slate-800">{booking.seat}</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Departure</p>
                        <p className="font-semibold text-slate-800">{booking.departTime}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wide text-slate-400">Price</p>
                        <p className="font-semibold text-slate-800">
                          ${booking.priceUsd.toFixed(2)} / {booking.priceKgs} KGS
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="border-t border-dashed border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-500">
                  Show this QR code to the driver or station attendant before boarding.
                </div>
              </div>

              {cloudError && (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-700 ring-1 ring-amber-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  Your pass was generated, but saving to the cloud failed. The ticket above is still valid for this demo.
                </div>
              )}

              <button
                onClick={download}
                className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow transition active:scale-[0.99] ${
                  downloaded ? 'bg-slate-700' : 'bg-indigo-600 shadow-indigo-200 hover:bg-indigo-500'
                }`}
              >
                {downloaded ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Ticket Downloaded
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" /> Download Ticket
                  </>
                )}
              </button>
              <button
                onClick={onClose}
                className="mt-2 w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                Done
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
