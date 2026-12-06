// SERVICE = business rules. Decides what happens, throws AppError. No req/res.
import { pool } from "../db/pool.js";
import { AppError } from "../lib/errors.js";
import * as customerRoomModel from "../models/customer-room.model.js";

export async function listCustomerRooms() {
  const rooms = await customerRoomModel.findActiveRooms(pool);
  const equipment = await customerRoomModel.findEquipmentForActiveRooms(pool);
  const equipmentByRoom = new Map<string, { id: string; name: string }[]>();

  for (const item of equipment) {
    const roomEquipment = equipmentByRoom.get(item.room_id) ?? [];
    roomEquipment.push({ id: item.id, name: item.name });
    equipmentByRoom.set(item.room_id, roomEquipment);
  }

  return rooms.map((room) => ({
    ...room,
    equipment: equipmentByRoom.get(room.id) ?? [],
  }));
}

export async function getCustomerRoom(id: string) {
  const room = await customerRoomModel.findActiveRoomById(pool, id);
  if (!room) throw new AppError(404, "Room not found");

  const equipment = await customerRoomModel.findRoomEquipment(pool, room.id);
  const durationOptions = await customerRoomModel.findActiveDurationOptions(pool, room.id);

  return {
    ...room,
    equipment,
    duration_options: durationOptions,
  };
}
