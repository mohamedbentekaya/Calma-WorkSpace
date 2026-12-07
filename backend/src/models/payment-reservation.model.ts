// MODEL = SQL only. No rules, no req/res.
// `db` is either the pool (single query) or a client (inside a transaction).
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface PaymentReservation {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  room_id: string;
  room_name: string;
  purpose: string;
  start_time: Date;
  end_time: Date;
  status: string;
  effective_status: string;
  payment_status: string;
  paid_at: Date | null;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  cancelled_at: Date | null;
  created_at: Date;
}

export async function findReservations(
  db: Db,
  customerNamePattern: string | null,
  date: string | undefined
) {
  const result = await db.query<PaymentReservation>(
    `SELECT r.id,
            r.customer_id,
            u.name AS customer_name,
            u.email AS customer_email,
            r.room_id,
            rm.name AS room_name,
            r.purpose,
            r.start_time,
            r.end_time,
            r.status,
            r.effective_status,
            r.payment_status,
            r.paid_at,
            r.duration_minutes,
            r.price_per_chair,
            r.chairs_count,
            r.total_amount,
            r.cancelled_at,
            r.created_at
       FROM reservations_with_status r
       JOIN users u ON u.id = r.customer_id
       JOIN rooms rm ON rm.id = r.room_id
      WHERE ($1::text IS NULL OR u.name ILIKE $1 ESCAPE chr(92))
        AND (
          $2::date IS NULL
          OR (
            r.start_time >= ($2::date)::timestamp AT TIME ZONE 'Africa/Tunis'
            AND r.start_time < (($2::date + 1))::timestamp AT TIME ZONE 'Africa/Tunis'
          )
        )
      ORDER BY r.start_time DESC, r.id
      LIMIT 200`,
    [customerNamePattern, date ?? null]
  );
  return result.rows;
}

export async function setReservationPaymentStatus(
  db: Db,
  id: string,
  paymentStatus: "paid" | "unpaid"
) {
  const updateResult = await db.query(
    `UPDATE reservations
        SET payment_status = $2
      WHERE id = $1`,
    [id, paymentStatus]
  );
  if (updateResult.rowCount === 0) return null;

  const result = await db.query<PaymentReservation>(
    `SELECT r.id,
            r.customer_id,
            u.name AS customer_name,
            u.email AS customer_email,
            r.room_id,
            rm.name AS room_name,
            r.purpose,
            r.start_time,
            r.end_time,
            r.status,
            r.effective_status,
            r.payment_status,
            r.paid_at,
            r.duration_minutes,
            r.price_per_chair,
            r.chairs_count,
            r.total_amount,
            r.cancelled_at,
            r.created_at
       FROM reservations_with_status r
       JOIN users u ON u.id = r.customer_id
       JOIN rooms rm ON rm.id = r.room_id
      WHERE r.id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}
