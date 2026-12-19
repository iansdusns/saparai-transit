/*
# Create bookings table for SaparAI (single-tenant, no auth)

1. New Tables
- `bookings`: one row per purchased ticket.
  - `id` (uuid, primary key, auto-generated)
  - `booking_ref` (text, unique, not null) — human-readable reference shown on the boarding pass, e.g. "SPR-7K3M9Q"
  - `ride_id` (text, not null) — identifier of the mocked ride offering in the app
  - `carrier` (text, not null) — carrier name at time of booking
  - `origin` (text, not null)
  - `destination` (text, not null)
  - `transport_type` (text, not null) — "bus" | "minibus" | "shared"
  - `departure_time` (timestamptz, not null)
  - `seat_number` (text, not null)
  - `passenger_name` (text, not null)
  - `price_usd` (numeric, not null)
  - `price_kgs` (integer, not null)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `bookings`.
- Grant SELECT, INSERT to `anon` + `authenticated` (this app has no sign-in; bookings are intentionally app-scoped, not user-scoped).
- Four separate policies (select/insert) scoped TO anon, authenticated.
- No UPDATE/DELETE needed: tickets are immutable once generated.

3. Notes
- No auth flow in the app, so no user_id column and no auth.uid() predicates.
- Ride data itself is mocked in the frontend; only bookings persist.
*/

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref text UNIQUE NOT NULL,
  ride_id text NOT NULL,
  carrier text NOT NULL,
  origin text NOT NULL,
  destination text NOT NULL,
  transport_type text NOT NULL,
  departure_time timestamptz NOT NULL,
  seat_number text NOT NULL,
  passenger_name text NOT NULL,
  price_usd numeric NOT NULL,
  price_kgs integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON bookings TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view bookings" ON bookings;
CREATE POLICY "Anyone can view bookings"
ON bookings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create bookings" ON bookings;
CREATE POLICY "Anyone can create bookings"
ON bookings FOR INSERT
TO anon, authenticated
WITH CHECK (true);
