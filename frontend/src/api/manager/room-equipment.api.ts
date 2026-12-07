// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type { Equipment } from "../../types/equipment";
import type { Room } from "../../types/room";

export function getRoom(roomId: string) {
  return http<Room>(`/api/manager/rooms/${roomId}`);
}

export function getRoomEquipment(roomId: string) {
  return http<Equipment[]>(`/api/manager/rooms/${roomId}/equipment`);
}

export function setRoomEquipment(roomId: string, equipmentIds: string[]) {
  return http<Equipment[]>(`/api/manager/rooms/${roomId}/equipment`, {
    method: "PUT",
    body: { equipment_ids: equipmentIds },
  });
}
