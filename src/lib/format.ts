import type { AmenityKey, TransportType } from './rides';

export const TRANSPORT_LABEL: Record<TransportType, string> = {
  bus: 'Official Bus',
  minibus: 'Minibus Sprinter',
  shared: 'Verified Shared Ride',
};

export const TRANSPORT_STYLE: Record<TransportType, string> = {
  bus: 'bg-blue-50 text-blue-700 ring-blue-200',
  minibus: 'bg-amber-50 text-amber-700 ring-amber-200',
  shared: 'bg-teal-50 text-teal-700 ring-teal-200',
};

export const AMENITY_META: Record<AmenityKey, { label: string }> = {
  wifi: { label: 'Wi-Fi' },
  luggage: { label: 'Extra Luggage' },
  ac: { label: 'A/C' },
  direct: { label: 'Direct Drop-off' },
  charging: { label: 'USB Charging' },
  water: { label: 'Water' },
};

export function estimateDepartLabel(minutes: number): string {
  if (minutes < 60) return `in ~${minutes} mins`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `in ~${h}h` : `in ~${h}h ${m}m`;
}
