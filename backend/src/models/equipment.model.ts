// MODEL = SQL only. No rules, no req/res.
// `db` is either the pool (single query) or a client (inside a transaction).
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface Equipment {
  id: string;
  name: string;
  created_at: Date;
}

export async function findAllEquipment(db: Db) {
  const result = await db.query<Equipment>(
    "SELECT * FROM equipment ORDER BY name"
  );
  return result.rows;
}

export async function insertEquipment(db: Db, name: string) {
  const result = await db.query<Equipment>(
    "INSERT INTO equipment (name) VALUES ($1) RETURNING *",
    [name]
  );
  return result.rows[0];
}

export async function updateEquipmentName(db: Db, id: string, name: string) {
  const result = await db.query<Equipment>(
    "UPDATE equipment SET name = $1 WHERE id = $2 RETURNING *",
    [name, id]
  );
  return result.rows[0] ?? null;
}

export async function deleteEquipment(db: Db, id: string) {
  const result = await db.query(
    "DELETE FROM equipment WHERE id = $1 RETURNING id",
    [id]
  );
  return (result.rowCount ?? 0) > 0;
}

export async function findRoomEquipment(db: Db, roomId: string) {
  const result = await db.query<Equipment>(
    `SELECT e.*
       FROM equipment e
       JOIN room_equipment re ON re.equipment_id = e.id
      WHERE re.room_id = $1
      ORDER BY e.name`,
    [roomId]
  );
  return result.rows;
}

export async function findEquipmentIds(db: Db, ids: string[]) {
  const result = await db.query<{ id: string }>(
    "SELECT id FROM equipment WHERE id = ANY($1::uuid[]) FOR KEY SHARE",
    [ids]
  );
  return result.rows.map((row) => row.id);
}

export async function deleteRoomEquipment(db: Db, roomId: string) {
  await db.query("DELETE FROM room_equipment WHERE room_id = $1", [roomId]);
}

export async function insertRoomEquipment(
  db: Db,
  roomId: string,
  equipmentIds: string[]
) {
  await db.query(
    `INSERT INTO room_equipment (room_id, equipment_id)
     SELECT $1, unnest($2::uuid[])`,
    [roomId, equipmentIds]
  );
}
