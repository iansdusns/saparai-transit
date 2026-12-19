import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase configuration');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface BookingRow {
  booking_ref: string;
  ride_id: string;
  carrier: string;
  origin: string;
  destination: string;
  transport_type: string;
  departure_time: string;
  seat_number: string;
  passenger_name: string;
  price_usd: number;
  price_kgs: number;
}

export async function saveBooking(row: BookingRow): Promise<{ ref: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from('bookings')
    .insert(row)
    .select('booking_ref')
    .single();

  if (error) {
    console.error('Failed to save booking:', error.message);
    return { ref: null, error: error.message };
  }

  return { ref: data?.booking_ref ?? null, error: null };
}
