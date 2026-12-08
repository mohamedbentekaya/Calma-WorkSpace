import { http } from "../../lib/http";
import type {
  MonitoringRoom,
  MonitoringRoomDetail,
} from "../../types/monitoring-room";

export function getMonitoringRooms() {
  return http<MonitoringRoom[]>("/api/monitoring/rooms");
}

export function getMonitoringRoom(id: string) {
  return http<MonitoringRoomDetail>(`/api/monitoring/rooms/${id}`);
}
