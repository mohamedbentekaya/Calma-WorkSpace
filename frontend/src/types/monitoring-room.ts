export interface MonitoringRoom {
  id: string;
  name: string;
  room_type: string;
  description: string | null;
  rows_count: number;
  chairs_per_row: number;
  capacity: number;
  active_chairs: number;
  occupied_now: number;
}

export interface MonitoringRoomDurationOption {
  id: string;
  duration_minutes: number;
  price_per_chair: string;
}

export interface MonitoringRoomDetail
  extends Omit<MonitoringRoom, "active_chairs" | "occupied_now"> {
  duration_options: MonitoringRoomDurationOption[];
}
