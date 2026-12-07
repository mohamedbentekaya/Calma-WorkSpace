// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type { RoomDimensionsResult } from "../../types/room-dimensions";

export function changeRoomDimensions(
  roomId: string,
  rowsCount: number,
  chairsPerRow: number,
) {
  return http<RoomDimensionsResult>(`/api/manager/rooms/${roomId}/dimensions`, {
    method: "PATCH",
    body: { rows_count: rowsCount, chairs_per_row: chairsPerRow },
  });
}
