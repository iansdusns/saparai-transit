export type TransportType = 'bus' | 'minibus' | 'shared';

export interface Ride {
  id: string;
  type: TransportType;
  carrier: string;
  vehicle: string;
  from: string;
  to: string;
  departTime: string; // display, e.g. "08:30"
  departMinutesFromNow?: number; // for dynamic departures
  arriveTime: string;
  durationHours: number;
  priceUsd: number;
  kgsRate: number; // KGS per USD
  totalSeats: number;
  seatsFilled: number;
  fixedSchedule: boolean;
  departureConfidence?: number; // 0-100 for AI prediction
  aiNote?: string;
  amenities: AmenityKey[];
  aiScore: number; // 0-100 used for AI ranking
  luggageFriendly: boolean;
}

export type AmenityKey = 'wifi' | 'luggage' | 'ac' | 'direct' | 'charging' | 'water';

export interface SeatMap {
  rows: number;
  cols: number; // 2 or 3 per row
  aisleAfterCol: number; // 1-based col index after which aisle appears
  taken: string[]; // seat ids like "1A"
  luggageCells: string[]; // seat ids reserved for luggage
}

export interface Booking {
  bookingRef: string;
  ride: Ride;
  seat: string;
  passengerName: string;
  departTime: string;
  arriveTime: string;
  priceUsd: number;
  priceKgs: number;
  savedToCloud: boolean;
}

export const CITY_OPTIONS = [
  'Bishkek',
  'Karakol',
  'Osh',
  'Cholpon-Ata',
  'Almaty',
  'Naryn',
  'Talas',
] as const;

export const RIDES: Ride[] = [
  {
    id: 'r1',
    type: 'minibus',
    carrier: 'SprintLine Kyrgyzstan',
    vehicle: 'Mercedes Sprinter',
    from: 'Bishkek',
    to: 'Karakol',
    departTime: 'Dynamic',
    departMinutesFromNow: 15,
    arriveTime: '13:45',
    durationHours: 5.5,
    priceUsd: 8.5,
    kgsRate: 87,
    totalSeats: 18,
    seatsFilled: 15,
    fixedSchedule: false,
    departureConfidence: 92,
    aiNote: 'Departure predicted from live seat occupancy at Ak-Ordo West station',
    amenities: ['wifi', 'luggage', 'ac', 'charging'],
    aiScore: 88,
    luggageFriendly: true,
  },
  {
    id: 'r2',
    type: 'bus',
    carrier: 'Bishkek Western Bus Station',
    vehicle: 'Official Coach (Volvo 9700)',
    from: 'Bishkek',
    to: 'Karakol',
    departTime: '09:00',
    arriveTime: '15:00',
    durationHours: 6,
    priceUsd: 5.75,
    kgsRate: 87,
    totalSeats: 44,
    seatsFilled: 19,
    fixedSchedule: true,
    amenities: ['luggage', 'ac', 'direct'],
    aiScore: 71,
    luggageFriendly: true,
  },
  {
    id: 'r3',
    type: 'minibus',
    carrier: 'Osh Transit Co.',
    vehicle: 'Mercedes Sprinter',
    from: 'Bishkek',
    to: 'Osh',
    departTime: 'Dynamic',
    departMinutesFromNow: 40,
    arriveTime: '21:30',
    durationHours: 12,
    priceUsd: 22,
    kgsRate: 87,
    totalSeats: 16,
    seatsFilled: 9,
    fixedSchedule: false,
    departureConfidence: 84,
    aiNote: 'Sprinter filling steadily — 9 of 16 seats taken in the last hour',
    amenities: ['wifi', 'ac', 'charging', 'water'],
    aiScore: 76,
    luggageFriendly: false,
  },
  {
    id: 'r4',
    type: 'shared',
    carrier: 'Almaz Rides (Verified)',
    vehicle: 'Hyundai Starex (4 seats)',
    from: 'Bishkek',
    to: 'Cholpon-Ata',
    departTime: 'Dynamic',
    departMinutesFromNow: 25,
    arriveTime: '11:30',
    durationHours: 3,
    priceUsd: 7,
    kgsRate: 87,
    totalSeats: 4,
    seatsFilled: 2,
    fixedSchedule: false,
    departureConfidence: 96,
    aiNote: 'Driver verified 4.9 stars — departing once 3 of 4 seats confirmed',
    amenities: ['ac', 'direct', 'water'],
    aiScore: 81,
    luggageFriendly: true,
  },
  {
    id: 'r5',
    type: 'bus',
    carrier: 'Kyrgyz State Rail & Bus',
    vehicle: 'Official Coach (Yutong ZK6122)',
    from: 'Bishkek',
    to: 'Almaty',
    departTime: '07:30',
    arriveTime: '14:10',
    durationHours: 6.7,
    priceUsd: 14,
    kgsRate: 87,
    totalSeats: 49,
    seatsFilled: 41,
    fixedSchedule: true,
    aiNote: 'Cross-border documents handled on board — arrive 20 min early',
    amenities: ['wifi', 'luggage', 'ac', 'charging', 'water'],
    aiScore: 69,
    luggageFriendly: true,
  },
  {
    id: 'r6',
    type: 'shared',
    carrier: 'Aidos Express (Verified)',
    vehicle: 'Toyota Sequoia (5 seats)',
    from: 'Bishkek',
    to: 'Almaty',
    departTime: 'Dynamic',
    departMinutesFromNow: 70,
    arriveTime: '13:15',
    durationHours: 5.25,
    priceUsd: 25,
    kgsRate: 87,
    totalSeats: 5,
    seatsFilled: 3,
    fixedSchedule: false,
    departureConfidence: 78,
    aiNote: 'One more passenger needed before departure — border queue predicted short',
    amenities: ['ac', 'direct', 'charging'],
    aiScore: 64,
    luggageFriendly: false,
  },
  {
    id: 'r7',
    type: 'minibus',
    carrier: 'Issyk-Kul Sprinters',
    vehicle: 'Mercedes Sprinter',
    from: 'Bishkek',
    to: 'Cholpon-Ata',
    departTime: 'Dynamic',
    departMinutesFromNow: 55,
    arriveTime: '12:50',
    durationHours: 3.7,
    priceUsd: 6,
    kgsRate: 87,
    totalSeats: 18,
    seatsFilled: 17,
    fixedSchedule: false,
    departureConfidence: 94,
    aiNote: 'Weekend surge — nearly full, one seat left at this price',
    amenities: ['luggage', 'ac', 'direct'],
    aiScore: 74,
    luggageFriendly: true,
  },
  {
    id: 'r8',
    type: 'bus',
    carrier: 'Bishkek Southern Bus Station',
    vehicle: 'Official Coach (Volvo B12B)',
    from: 'Bishkek',
    to: 'Osh',
    departTime: '18:00',
    arriveTime: '07:20 (+1)',
    durationHours: 13.3,
    priceUsd: 16.5,
    kgsRate: 87,
    totalSeats: 44,
    seatsFilled: 12,
    fixedSchedule: true,
    aiNote: 'Overnight coach — reclining seats and a rest stop in Toktogul',
    amenities: ['wifi', 'luggage', 'ac', 'charging', 'direct'],
    aiScore: 66,
    luggageFriendly: true,
  },
];

export function seatMapFor(ride: Ride): SeatMap {
  if (ride.type === 'bus') {
    // 4-across coach: 2 + aisle + 2
    const taken: string[] = [];
    for (let r = 1; r <= 11; r++) {
      const rowSeats = ['A', 'B', 'C', 'D'];
      for (const c of rowSeats) {
        const id = `${r}${c}`;
        // deterministic pseudo-random fill ~43%
        if ((r * 7 + c.charCodeAt(0) * 13) % 23 < 10) taken.push(id);
      }
    }
    return { rows: 11, cols: 4, aisleAfterCol: 2, taken, luggageCells: [] };
  }
  if (ride.type === 'minibus') {
    // 3-across sprinter: 2 + aisle + 1, 6 rows
    const taken: string[] = [];
    for (let r = 1; r <= 6; r++) {
      for (const c of ['A', 'B', 'C']) {
        const id = `${r}${c}`;
        if ((r * 11 + c.charCodeAt(0) * 5) % 17 < 8) taken.push(id);
      }
    }
    // ensure the mock occupancy matches roughly
    return { rows: 6, cols: 3, aisleAfterCol: 2, taken, luggageCells: ['6C'] };
  }
  // shared: 2 + aisle + 1, 2 rows
  const takenShared = ride.id === 'r4' ? ['1A', '1C'] : ['1A', '2A', '1B'];
  return { rows: 2, cols: 3, aisleAfterCol: 2, taken: takenShared, luggageCells: [] };
}

export function seatCount(map: SeatMap): number {
  return map.rows * map.cols - map.luggageCells.length;
}

export function formatKgs(usd: number, rate: number): number {
  return Math.round(usd * rate);
}

export function durationLabel(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
