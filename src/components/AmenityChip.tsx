import { Wifi, Luggage, Snowflake, MapPin, Usb, CupSoda } from 'lucide-react';
import type { AmenityKey } from '@/lib/rides';
import { AMENITY_META } from '@/lib/format';
import type { LucideIcon } from 'lucide-react';

const ICONS: Record<AmenityKey, LucideIcon> = {
  wifi: Wifi,
  luggage: Luggage,
  ac: Snowflake,
  direct: MapPin,
  charging: Usb,
  water: CupSoda,
};

export default function AmenityChip({ amenity }: { amenity: AmenityKey }) {
  const Icon = ICONS[amenity];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"
      title={AMENITY_META[amenity].label}
    >
      <Icon className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{AMENITY_META[amenity].label}</span>
    </span>
  );
}
