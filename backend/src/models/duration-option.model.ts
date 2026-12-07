// MODEL = SQL only. No rules, no req/res.
// `db` is either the pool (single query) or a client (inside a transaction).
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface DurationOption {
  id: string;
  room_id: string;
  duration_minutes: number;
  price_per_chair: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ActiveRoom {
  id: string;
  name: string;
}

export async function findActiveRooms(db: Db) {
  const result = await db.query<ActiveRoom>(
    "SELECT id, name FROM rooms WHERE is_active = true ORDER BY name"
  );
  return result.rows;
}

export async function findRoomById(db: Db, id: string) {
  const result = await db.query<{ id: string }>(
    "SELECT id FROM rooms WHERE id = $1",
    [id]
  );
  return result.rows[0] ?? null;
}

export async function findRoomDurationOptions(db: Db, roomId: string) {
  const result = await db.query<DurationOption>(
    `SELECT id, room_id, duration_minutes, price_per_chair, is_active, created_at, updated_at
       FROM room_duration_options
      WHERE room_id = $1
      ORDER BY duration_minutes`,
    [roomId]
  );
  return result.rows;
}

export async function insertDurationOption(
  db: Db,
  roomId: string,
  input: { duration_minutes: number; price_per_chair: string }
) {
  const result = await db.query<DurationOption>(
    `INSERT INTO room_duration_options (room_id, duration_minutes, price_per_chair)
     VALUES ($1, $2, $3)
     RETURNING id, room_id, duration_minutes, price_per_chair, is_active, created_at, updated_at`,
    [roomId, input.duration_minutes, input.price_per_chair]
  );
  return result.rows[0];
}

export async function updateDurationOptionPrice(
  db: Db,
  id: string,
  pricePerChair: string
) {
  const result = await db.query<DurationOption>(
    `UPDATE room_duration_options
        SET price_per_chair = $1
      WHERE id = $2
      RETURNING id, room_id, duration_minutes, price_per_chair, is_active, created_at, updated_at`,
    [pricePerChair, id]
  );
  return result.rows[0] ?? null;
}

export async function setDurationOptionStatus(
  db: Db,
  id: string,
  isActive: boolean
) {
  const result = await db.query<DurationOption>(
    `UPDATE room_duration_options
        SET is_active = $1
      WHERE id = $2
      RETURNING id, room_id, duration_minutes, price_per_chair, is_active, created_at, updated_at`,
    [isActive, id]
  );
  return result.rows[0] ?? null;
}
