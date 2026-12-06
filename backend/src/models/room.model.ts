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

// Locks the room row until the transaction ends (two dimension changes cannot run together)
export async function lockRoomById(db: Db, id: string) {
  const result = await db.query<Room>(
    "SELECT * FROM rooms WHERE id = $1 FOR UPDATE",
    [id]
  );
  return result.rows[0] ?? null;
}

// Active chairs outside the new grid that have a current or future blocking reservation.
// Returns their current chair numbers. Same rule as the database trigger.
export async function findBlockedChairNumbers(
  db: Db,
  roomId: string,
  rows: number,
  cols: number
) {
  const result = await db.query<{ chair_number: number }>(
    `SELECT c.chair_number
       FROM chairs c
      WHERE c.room_id = $1
        AND c.is_active
        AND (c.row_number > $2 OR c.column_number > $3)
        AND EXISTS (
              SELECT 1 FROM reservation_chairs rc
               WHERE rc.chair_id = c.id
                 AND rc.is_blocking
                 AND upper(rc.reserved_during) > now())
      ORDER BY c.chair_number`,
    [roomId, rows, cols]
  );
  return result.rows.map((r) => r.chair_number);
}

// Chairs outside the grid: inactive, number freed. Returns how many.
export async function deactivateChairsOutsideGrid(
  db: Db,
  roomId: string,
  rows: number,
  cols: number
) {
  const result = await db.query(
    `UPDATE chairs
        SET is_active = false, chair_number = NULL
      WHERE room_id = $1
        AND is_active
        AND (row_number > $2 OR column_number > $3)`,
    [roomId, rows, cols]
  );
  return result.rowCount ?? 0;
}

// Active chairs: chair_number = (row - 1) * new chairs_per_row + column. Returns how many changed.
export async function renumberActiveChairs(db: Db, roomId: string, cols: number) {
  const result = await db.query(
    `UPDATE chairs
        SET chair_number = (row_number - 1) * $2 + column_number
      WHERE room_id = $1
        AND is_active
        AND chair_number IS DISTINCT FROM (row_number - 1) * $2 + column_number`,
    [roomId, cols]
  );
  return result.rowCount ?? 0;
}

// Old inactive chairs inside the grid come back with the SAME id. Returns how many.
export async function reactivateChairsInsideGrid(
  db: Db,
  roomId: string,
  rows: number,
  cols: number
) {
  const result = await db.query(
    `UPDATE chairs
        SET is_active = true, chair_number = (row_number - 1) * $3 + column_number
      WHERE room_id = $1
        AND NOT is_active
        AND row_number <= $2
        AND column_number <= $3`,
    [roomId, rows, cols]
  );
  return result.rowCount ?? 0;
}

// Only positions with NO chair at all (active or inactive). Returns how many.
export async function insertMissingChairs(
  db: Db,
  roomId: string,
  rows: number,
  cols: number
) {
  const result = await db.query(
    `INSERT INTO chairs (room_id, row_number, column_number, chair_number)
     SELECT $1, rw, col, (rw - 1) * $3 + col
       FROM generate_series(1, $2::int) AS rw,
            generate_series(1, $3::int) AS col
      WHERE NOT EXISTS (
              SELECT 1 FROM chairs c
               WHERE c.room_id = $1
                 AND c.row_number = rw
                 AND c.column_number = col)`,
    [roomId, rows, cols]
  );
  return result.rowCount ?? 0;
}

export async function updateRoomDimensions(
  db: Db,
  id: string,
  rows: number,
  cols: number
) {
  const result = await db.query<Room>(
    `UPDATE rooms SET rows_count = $1, chairs_per_row = $2
      WHERE id = $3 RETURNING *`,
    [rows, cols, id]
  );
  return result.rows[0];
}