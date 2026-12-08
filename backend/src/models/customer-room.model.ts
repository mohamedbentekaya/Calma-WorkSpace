// MODEL = SQL only. No rules, no req/res.
import type { Pool, PoolClient } from "pg";

type Db = Pool | PoolClient;

export interface CustomerRoom {
  id: string;
  name: string;
  room_type: string;
  description: string | null;
  rows_count: number;
  chairs_per_row: number;
  capacity: number;
}

export interface CustomerRoomEquipment {
  room_id: string;
  id: string;
  name: string;
}

export interface CustomerRoomDurationOption {
  id: string;
  duration_minutes: number;
  price_per_chair: string;
}

export async function findActiveRooms(db: Db) {
  const result = await db.query<CustomerRoom>(
    `SELECT id, name, room_type, description, rows_count, chairs_per_row, capacity
       FROM rooms
      WHERE is_active = true
      ORDER BY name`
  );
  return result.rows;
}

export async function findActiveRoomById(db: Db, id: string) {
  const result = await db.query<CustomerRoom>(
    `SELECT id, name, room_type, description, rows_count, chairs_per_row, capacity
       FROM rooms
      WHERE id = $1 AND is_active = true`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function findEquipmentForActiveRooms(db: Db) {
  const result = await db.query<CustomerRoomEquipment>(
    `SELECT re.room_id, e.id, e.name
       FROM room_equipment re
       JOIN equipment e ON e.id = re.equipment_id
       JOIN rooms r ON r.id = re.room_id
      WHERE r.is_active = true
      ORDER BY e.name`
  );
  return result.rows;
}

export async function findRoomEquipment(db: Db, roomId: string) {
  const result = await db.query<Omit<CustomerRoomEquipment, "room_id">>(
    `SELECT e.id, e.name
       FROM room_equipment re
       JOIN equipment e ON e.id = re.equipment_id
      WHERE re.room_id = $1
      ORDER BY e.name`,
    [roomId]
  );
  return result.rows;
}

export async function findActiveDurationOptions(db: Db, roomId: string) {
  const result = await db.query<CustomerRoomDurationOption>(
    `SELECT id, duration_minutes, price_per_chair
       FROM room_duration_options
      WHERE room_id = $1 AND is_active = true
      ORDER BY duration_minutes`,
    [roomId]
  );
  return result.rows;
}
