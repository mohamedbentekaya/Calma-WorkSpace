// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type { CreateRoomInput, Room, UpdateRoomInput } from "../../types/room";

export function getRooms() {
  return http<Room[]>("/api/manager/rooms");
}

export function createRoom(input: CreateRoomInput) {
  return http<Room>("/api/manager/rooms", { method: "POST", body: input });
}

export function updateRoom(id: string, input: UpdateRoomInput) {
  return http<Room>(`/api/manager/rooms/${id}`, { method: "PATCH", body: input });
}

export function setRoomStatus(id: string, isActive: boolean) {
  return http<Room>(`/api/manager/rooms/${id}/status`, {
    method: "PATCH",
    body: { is_active: isActive },
  });
}