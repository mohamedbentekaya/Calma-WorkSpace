// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { withTransaction } from "../db/transaction.js";
import { AppError } from "../lib/errors.js";
import * as roomModel from "../models/room.model.js";
import type {
  CreateRoomInput,
  DimensionsInput,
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

// Change the grid size. Room and chairs change in ONE transaction.
// Chair ids are kept. Chairs are deactivated, never deleted.
export async function changeRoomDimensions(id: string, input: DimensionsInput) {
  return withTransaction(async (client) => {
    const current = await roomModel.lockRoomById(client, id);
    if (!current) throw new AppError(404, "Room not found");

    const rows = input.rows_count;
    const cols = input.chairs_per_row;

    // Same size: nothing to do
    if (current.rows_count === rows && current.chairs_per_row === cols) {
      return {
        room: current,
        summary: {
          chairs_created: 0,
          chairs_reactivated: 0,
          chairs_deactivated: 0,
          chairs_renumbered: 0,
        },
      };
    }

    // Refuse first, so nothing changes. The database trigger is the last protection.
    const blocked = await roomModel.findBlockedChairNumbers(client, id, rows, cols);
    if (blocked.length > 0) {
      throw new AppError(
        409,
        `Cannot reduce the room. These chairs have current or future reservations: ${blocked.join(", ")}`
      );
    }

    const deactivated = await roomModel.deactivateChairsOutsideGrid(client, id, rows, cols);
    const renumbered = await roomModel.renumberActiveChairs(client, id, cols);
    const reactivated = await roomModel.reactivateChairsInsideGrid(client, id, rows, cols);
    const created = await roomModel.insertMissingChairs(client, id, rows, cols);
    const room = await roomModel.updateRoomDimensions(client, id, rows, cols);

    return {
      room,
      summary: {
        chairs_created: created,
        chairs_reactivated: reactivated,
        chairs_deactivated: deactivated,
        chairs_renumbered: renumbered,
      },
    };
  });
}