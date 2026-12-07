// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { AppError } from "../lib/errors.js";
import * as durationOptionModel from "../models/duration-option.model.js";
import type {
  CreateDurationOptionInput,
  UpdateDurationOptionPriceInput,
} from "../schemas/duration-option.schema.js";

function isUniqueViolation(err: unknown) {
  return (err as { code?: string }).code === "23505";
}

const DUPLICATE_DURATION =
  "An active option with this duration already exists for this room";

export function listActiveRooms() {
  return durationOptionModel.findActiveRooms(pool);
}

export async function listRoomDurationOptions(roomId: string) {
  const room = await durationOptionModel.findRoomById(pool, roomId);
  if (!room) throw new AppError(404, "Room not found");
  return durationOptionModel.findRoomDurationOptions(pool, roomId);
}

export async function createRoomDurationOption(
  roomId: string,
  input: CreateDurationOptionInput
) {
  const room = await durationOptionModel.findRoomById(pool, roomId);
  if (!room) throw new AppError(404, "Room not found");

  try {
    return await durationOptionModel.insertDurationOption(pool, roomId, input);
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_DURATION);
    throw err;
  }
}

export async function updateDurationOptionPrice(
  id: string,
  input: UpdateDurationOptionPriceInput
) {
  const option = await durationOptionModel.updateDurationOptionPrice(
    pool,
    id,
    input.price_per_chair
  );
  if (!option) throw new AppError(404, "Duration option not found");
  return option;
}

export async function setDurationOptionStatus(id: string, isActive: boolean) {
  try {
    const option = await durationOptionModel.setDurationOptionStatus(
      pool,
      id,
      isActive
    );
    if (!option) throw new AppError(404, "Duration option not found");
    return option;
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_DURATION);
    throw err;
  }
}
