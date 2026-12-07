import type { Room } from "./room";

export interface RoomDimensionsSummary {
  chairs_created: number;
  chairs_reactivated: number;
  chairs_deactivated: number;
  chairs_renumbered: number;
}

export interface RoomDimensionsResult {
  room: Room;
  summary: RoomDimensionsSummary;
}
