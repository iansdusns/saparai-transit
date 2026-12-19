import { Bus, Users, Clock, BrainCircuit, ArrowRight, BadgeCheck, Truck } from 'lucide-react';
import type { Ride } from '@/lib/rides';
import { formatKgs, durationLabel } from '@/lib/rides';
import { TRANSPORT_LABEL, TRANSPORT_STYLE, estimateDepartLabel } from '@/lib/format';
import AmenityChip from './AmenityChip';

const TYPE_ICON = { bus: Bus, minibus: Truck, shared: Users };

interface Props {
  ride: Ride;
  highlighted: boolean;
  onSelect: (ride: Ride) => void;
}

export default function RideCard({ ride, highlighted, onSelect }: Props) {
  const Icon = TYPE_ICON[ride.type];
  const occupancy = Math.round((ride.seatsFilled / ride.totalSeats) * 100);
  const isDynamic = !ride.fixedSchedule;
  const fewSeatsLeft = ride.totalSeats - ride.seatsFilled <= 3;

  return (
    <article
      className={`relative rounded-2xl bg-white p-5 shadow-sm ring-1 transition-all duration-300 ${
        highlighted
          ? 'ring-2 ring-emerald-400 shadow-emerald-100 shadow-lg'
          : 'ring-slate-200 hover:shadow-md hover:ring-slate-300'
      }`}
    >
      {highlighted && (
        <span className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white shadow">
          <BrainCircuit className="h-3.5 w-3.5" />
          AI Pick
        </span>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${TRANSPORT_STYLE[ride.type]}`}
        >
          <Icon className="h-3.5 w-3.5" />
          {TRANSPORT_LABEL[ride.type]}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
          <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
          {ride.carrier}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="min-w-0">
          <p className="text-lg font-bold text-slate-900">{ride.departTime}</p>
          <p className="truncate text-sm text-slate-500">{ride.from}</p>
        </div>
        <div className="flex flex-1 flex-col items-center">
          <span className="flex items-center gap-1 text-xs font-medium text-slate-400">
            <Clock className="h-3 w-3" />
            {durationLabel(ride.durationHours)}
          </span>
          <div className="my-1 flex w-full items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            <span className="h-px flex-1 bg-slate-200" />
            <ArrowRight className="h-3.5 w-3.5 text-indigo-400" />
            <span className="h-px flex-1 bg-slate-200" />
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </div>
          <span className="text-xs text-slate-400">{ride.vehicle}</span>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-lg font-bold text-slate-900">{ride.arriveTime}</p>
          <p className="truncate text-sm text-slate-500">{ride.to}</p>
        </div>
      </div>

      {isDynamic && (
        <div className="mt-4 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-indigo-500" />
              {ride.seatsFilled}/{ride.totalSeats} seats filled
            </span>
            <span className="text-slate-400">{occupancy}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                occupancy >= 90
                  ? 'bg-gradient-to-r from-amber-400 to-rose-400'
                  : 'bg-gradient-to-r from-indigo-500 to-emerald-400'
              }`}
              style={{ width: `${occupancy}%` }}
            />
          </div>
          {ride.departureConfidence !== undefined && (
            <p className="mt-2.5 inline-flex flex-wrap items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <BrainCircuit className="h-3.5 w-3.5" />
              Estimated departure: {estimateDepartLabel(ride.departMinutesFromNow ?? 30)} ({ride.departureConfidence}%
              confidence)
            </p>
          )}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {ride.amenities.map((a) => (
          <AmenityChip key={a} amenity={a} />
        ))}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <p className="text-xl font-extrabold text-slate-900">
            ${ride.priceUsd.toFixed(2)}
            <span className="ml-2 text-sm font-medium text-slate-400">
              ≈ {formatKgs(ride.priceUsd, ride.kgsRate)} KGS
            </span>
          </p>
          {fewSeatsLeft && (
            <p className="mt-0.5 text-xs font-semibold text-rose-500">
              {ride.totalSeats - ride.seatsFilled} {ride.totalSeats - ride.seatsFilled === 1 ? 'seat' : 'seats'} left
            </p>
          )}
        </div>
        <button
          onClick={() => onSelect(ride)}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-indigo-600 active:scale-[0.98]"
        >
          Select Seat &amp; Book
        </button>
      </div>
    </article>
  );
}
