// MODEL = SQL only. No rules, no req/res.
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface ActiveRoom {
  id: string;
}

export interface ActiveDurationOption {
  id: string;
  duration_minutes: number;
}

export interface AvailabilityTimeRange {
  start_time: Date;
  end_time: Date;
}

export type ChairState = "available" | "reserved" | "running";

export interface AvailableChair {
  id: string;
  chair_number: number;
  row_number: number;
  column_number: number;
  state: ChairState;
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
  roomId: string,
  durationOptionId: string
) {
  const result = await db.query<ActiveDurationOption>(
    `SELECT id, duration_minutes
       FROM room_duration_options
      WHERE room_id = $1 AND id = $2 AND is_active = true`,
    [roomId, durationOptionId]
  );
  return result.rows[0] ?? null;
}

export async function findAvailabilityTimeRange(
  db: Db,
  date: string,
  hour: number,
  durationMinutes: number
) {
  const result = await db.query<AvailabilityTimeRange>(
    `SELECT start_time,
            start_time + $3::integer * INTERVAL '1 minute' AS end_time
       FROM (
         SELECT ($1::date + $2::integer * INTERVAL '1 hour')
                  AT TIME ZONE 'Africa/Tunis' AS start_time
       ) AS requested_time`,
    [date, hour, durationMinutes]
  );
  return result.rows[0];
}

export async function findRoomChairs(
  db: Db,
  roomId: string,
  startTime: Date,
  endTime: Date
) {
  const result = await db.query<AvailableChair>(
    `SELECT c.id, c.chair_number, c.row_number, c.column_number,
            CASE
              WHEN EXISTS (
                SELECT 1
                  FROM reservation_chairs rc
                 WHERE rc.chair_id = c.id
                   AND rc.is_blocking = true
                   AND rc.reserved_during
                       && tstzrange($2::timestamptz, $3::timestamptz, '[)')
              ) THEN 'reserved'
              WHEN EXISTS (
                SELECT 1
                  FROM reservation_chairs rc
                 WHERE rc.chair_id = c.id
                   AND rc.is_blocking = true
                   AND rc.reserved_during @> now()
              ) THEN 'running'
              ELSE 'available'
            END AS state
       FROM chairs c
      WHERE c.room_id = $1 AND c.is_active = true
      ORDER BY c.chair_number`,
    [roomId, startTime, endTime]
  );
  return result.rows;
}
