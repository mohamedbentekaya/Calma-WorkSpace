// MODEL = SQL only. No rules, no req/res.
// `db` is either the pool (single query) or a client (inside a transaction).
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface Room {
  id: string;
  name: string;
  room_type: string;
  description: string | null;
  rows_count: number;
  chairs_per_row: number;
  capacity: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export async function findAllRooms(db: Db, isActive?: boolean) {
  if (isActive === undefined) {
    const result = await db.query<Room>("SELECT * FROM rooms ORDER BY name");
    return result.rows;
  }
  const result = await db.query<Room>(
    "SELECT * FROM rooms WHERE is_active = $1 ORDER BY name",
    [isActive]
  );
  return result.rows;
}

export async function findRoomById(db: Db, id: string) {
  const result = await db.query<Room>("SELECT * FROM rooms WHERE id = $1", [id]);
  return result.rows[0] ?? null;
}

export async function insertRoom(
  db: Db,
  room: {
    name: string;
    room_type: string;
    description: string | null;
    rows_count: number;
    chairs_per_row: number;
  }
) {
  const result = await db.query<Room>(
    `INSERT INTO rooms (name, room_type, description, rows_count, chairs_per_row)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [room.name, room.room_type, room.description, room.rows_count, room.chairs_per_row]
  );
  return result.rows[0];
}

// chair_number counts row by row: (row - 1) * chairs_per_row + column
export async function insertChairsForRoom(db: Db, roomId: string) {
  await db.query(
    `INSERT INTO chairs (room_id, row_number, column_number, chair_number)
     SELECT r.id, rw, col, (rw - 1) * r.chairs_per_row + col
     FROM rooms r,
          generate_series(1, r.rows_count)     AS rw,
          generate_series(1, r.chairs_per_row) AS col
     WHERE r.id = $1`,
    [roomId]
  );
}

export async function updateRoomFields(
  db: Db,
  id: string,
  fields: { name?: string; room_type?: string; description?: string }
) {
  const result = await db.query<Room>(
    `UPDATE rooms
        SET name        = COALESCE($1, name),
            room_type   = COALESCE($2, room_type),
            description = COALESCE($3, description)
      WHERE id = $4
      RETURNING *`,
    [fields.name ?? null, fields.room_type ?? null, fields.description ?? null, id]
  );
  return result.rows[0] ?? null;
}

export async function setRoomActive(db: Db, id: string, isActive: boolean) {
  const result = await db.query<Room>(
    "UPDATE rooms SET is_active = $1 WHERE id = $2 RETURNING *",
    [isActive, id]
  );
  return result.rows[0] ?? null;
}