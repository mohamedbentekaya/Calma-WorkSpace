// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { withTransaction } from "../db/transaction.js";
import { AppError } from "../lib/errors.js";
import * as roomModel from "../models/room.model.js";
import type {
  CreateRoomInput,
  UpdateRoomInput,
} from "../schemas/room.schema.js";

function isUniqueViolation(err: unknown) {
  return (err as { code?: string }).code === "23505";
}

const DUPLICATE_NAME = "A room with this name already exists";

export function listRooms(isActive?: boolean) {
  return roomModel.findAllRooms(pool, isActive);
}

export async function getRoom(id: string) {
  const room = await roomModel.findRoomById(pool, id);
  if (!room) throw new AppError(404, "Room not found");
  return room;
}

// Room + all its chairs in ONE transaction
export async function createRoom(input: CreateRoomInput) {
  try {
    return await withTransaction(async (client) => {
      const room = await roomModel.insertRoom(client, {
        name: input.name,
        room_type: input.room_type,
        description: input.description ?? null,
        rows_count: input.rows_count,
        chairs_per_row: input.chairs_per_row,
      });
      await roomModel.insertChairsForRoom(client, room.id);
      return room;
    });
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_NAME);
    throw err;
  }
}

export async function updateRoom(id: string, input: UpdateRoomInput) {
  try {
    const room = await roomModel.updateRoomFields(pool, id, input);
    if (!room) throw new AppError(404, "Room not found");
    return room;
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_NAME);
    throw err;
  }
}

// Only changes rooms.is_active. Chairs and reservations are not touched.
export async function setRoomStatus(id: string, isActive: boolean) {
  const room = await roomModel.setRoomActive(pool, id, isActive);
  if (!room) throw new AppError(404, "Room not found");
  return room;
}