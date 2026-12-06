// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { withTransaction } from "../db/transaction.js";
import { AppError } from "../lib/errors.js";
import * as equipmentModel from "../models/equipment.model.js";
import * as roomModel from "../models/room.model.js";
import type {
  EquipmentNameInput,
  RoomEquipmentInput,
} from "../schemas/equipment.schema.js";

function isUniqueViolation(err: unknown) {
  return (err as { code?: string }).code === "23505";
}

const DUPLICATE_NAME = "Equipment with this name already exists";

export function listEquipment() {
  return equipmentModel.findAllEquipment(pool);
}

export async function createEquipment(input: EquipmentNameInput) {
  try {
    return await equipmentModel.insertEquipment(pool, input.name);
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_NAME);
    throw err;
  }
}

export async function updateEquipment(id: string, input: EquipmentNameInput) {
  try {
    const equipment = await equipmentModel.updateEquipmentName(
      pool,
      id,
      input.name
    );
    if (!equipment) throw new AppError(404, "Equipment not found");
    return equipment;
  } catch (err) {
    if (isUniqueViolation(err)) throw new AppError(409, DUPLICATE_NAME);
    throw err;
  }
}

export async function removeEquipment(id: string) {
  const deleted = await equipmentModel.deleteEquipment(pool, id);
  if (!deleted) throw new AppError(404, "Equipment not found");
  return { deleted: true };
}

export async function listRoomEquipment(roomId: string) {
  const room = await roomModel.findRoomById(pool, roomId);
  if (!room) throw new AppError(404, "Room not found");
  return equipmentModel.findRoomEquipment(pool, roomId);
}

export async function replaceRoomEquipment(
  roomId: string,
  input: RoomEquipmentInput
) {
  const equipmentIds = [...new Set(input.equipment_ids)];

  return withTransaction(async (client) => {
    const room = await roomModel.lockRoomById(client, roomId);
    if (!room) throw new AppError(404, "Room not found");

    const existingIds = new Set(
      await equipmentModel.findEquipmentIds(client, equipmentIds)
    );
    const unknownId = equipmentIds.find((id) => !existingIds.has(id));
    if (unknownId) {
      throw new AppError(400, `Unknown equipment id: ${unknownId}`);
    }

    await equipmentModel.deleteRoomEquipment(client, roomId);
    await equipmentModel.insertRoomEquipment(client, roomId, equipmentIds);
    return equipmentModel.findRoomEquipment(client, roomId);
  });
}
