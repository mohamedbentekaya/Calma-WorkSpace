// MODEL = SQL only. No rules, no req/res.
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface ActiveRoom {
  id: string;
}

export interface ActiveDurationOption {
  id: string;
  duration_minutes: number;
  price_per_chair: string;
}

export interface ActiveChair {
  id: string;
  chair_number: number;
}

export interface ReservationTimes {
  start_time: Date;
  end_time: Date;
  is_future: boolean;
}

export interface CreatedReservation {
  id: string;
  room_id: string;
  duration_option_id: string;
  purpose: string;
  status: string;
  payment_status: string;
  start_time: Date;
  end_time: Date;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  created_at: Date;
}

export async function findActiveRoom(db: Db, roomId: string) {
  const result = await db.query<ActiveRoom>(
    "SELECT id FROM rooms WHERE id = $1 AND is_active = true",
    [roomId]
  );
  return result.rows[0] ?? null;
}

export async function findActiveDurationOption(
  db: Db,
  durationOptionId: string,
  roomId: string
) {
  const result = await db.query<ActiveDurationOption>(
    `SELECT id, duration_minutes, price_per_chair
       FROM room_duration_options
      WHERE id = $1 AND room_id = $2 AND is_active = true`,
    [durationOptionId, roomId]
  );
  return result.rows[0] ?? null;
}

export async function findActiveChairsForRoom(
  db: Db,
  roomId: string,
  chairIds: string[]
) {
  const result = await db.query<ActiveChair>(
    `SELECT id, chair_number
       FROM chairs
      WHERE room_id = $1 AND id = ANY($2::uuid[]) AND is_active = true
      ORDER BY chair_number`,
    [roomId, chairIds]
  );
  return result.rows;
}

export async function computeReservationTimes(
  db: Db,
  date: string,
  hour: number,
  durationMinutes: number
) {
  const result = await db.query<ReservationTimes>(
    `WITH requested_start AS (
       SELECT ($1::date + $2::integer * INTERVAL '1 hour')
                AT TIME ZONE 'Africa/Tunis' AS start_time
     )
     SELECT start_time,
            start_time + $3::integer * INTERVAL '1 minute' AS end_time,
            start_time > now() AS is_future
       FROM requested_start`,
    [date, hour, durationMinutes]
  );
  return result.rows[0];
}

export async function insertReservation(
  db: Db,
  reservation: {
    customer_id: string;
    room_id: string;
    duration_option_id: string;
    purpose: string;
    start_time: Date;
    end_time: Date;
    duration_minutes: number;
    price_per_chair: string;
    chairs_count: number;
  }
) {
  const result = await db.query<CreatedReservation>(
    `INSERT INTO reservations (
       customer_id, room_id, duration_option_id, purpose,
       start_time, end_time, duration_minutes, price_per_chair,
       chairs_count, total_amount
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $8::numeric * $9::integer)
     RETURNING *`,
    [
      reservation.customer_id,
      reservation.room_id,
      reservation.duration_option_id,
      reservation.purpose,
      reservation.start_time,
      reservation.end_time,
      reservation.duration_minutes,
      reservation.price_per_chair,
      reservation.chairs_count,
    ]
  );
  return result.rows[0];
}

export async function insertReservationChair(
  db: Db,
  reservationId: string,
  chairId: string,
  roomId: string
) {
  await db.query(
    `INSERT INTO reservation_chairs (reservation_id, chair_id, room_id)
     VALUES ($1, $2, $3)`,
    [reservationId, chairId, roomId]
  );
}
