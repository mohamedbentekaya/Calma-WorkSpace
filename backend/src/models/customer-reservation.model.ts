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

export interface CustomerReservationRow {
  id: string;
  room_id: string;
  room_name: string;
  purpose: string;
  status: string;
  effective_status: "pending_payment" | "confirmed" | "cancelled" | "completed";
  payment_status: string;
  start_time: Date;
  end_time: Date;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  paid_at: Date | null;
  cancelled_at: Date | null;
  created_at: Date;
  chair_numbers: number[];
}

export interface ReservationForCustomer {
  id: string;
  status: string;
}

export interface CancelledReservation {
  id: string;
  status: string;
  payment_status: string;
  cancelled_at: Date | null;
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

export async function findReservationsByCustomer(db: Db, customerId: string) {
  const result = await db.query<CustomerReservationRow>(
    `SELECT r.id, r.room_id, rm.name AS room_name, r.purpose, r.status, r.effective_status, r.payment_status,
            r.start_time, r.end_time, r.duration_minutes, r.price_per_chair, r.chairs_count, r.total_amount,
            r.paid_at, r.cancelled_at, r.created_at,
            COALESCE((SELECT array_agg(c.chair_number ORDER BY c.chair_number)
                        FILTER (WHERE c.chair_number IS NOT NULL)
                        FROM reservation_chairs rc JOIN chairs c ON c.id = rc.chair_id
                       WHERE rc.reservation_id = r.id), '{}') AS chair_numbers
       FROM reservations_with_status r
       JOIN rooms rm ON rm.id = r.room_id
      WHERE r.customer_id = $1
      ORDER BY r.start_time DESC, r.created_at DESC`,
    [customerId]
  );
  return result.rows;
}

export async function findReservationForCustomer(
  db: Db,
  id: string,
  customerId: string
) {
  const result = await db.query<ReservationForCustomer>(
    `SELECT id, status
       FROM reservations
      WHERE id = $1 AND customer_id = $2`,
    [id, customerId]
  );
  return result.rows[0] ?? null;
}

export async function cancelReservation(db: Db, id: string, customerId: string) {
  const result = await db.query<CancelledReservation>(
    `UPDATE reservations
        SET status = 'cancelled'
      WHERE id = $1 AND customer_id = $2
      RETURNING id, status, payment_status, cancelled_at`,
    [id, customerId]
  );
  return result.rows[0] ?? null;
}
