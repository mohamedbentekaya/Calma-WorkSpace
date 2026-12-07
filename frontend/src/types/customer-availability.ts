export type ChairState = "available" | "reserved" | "running";

export interface AvailabilityChair {
  id: string;
  chair_number: number;
  row_number: number;
  column_number: number;
  state: ChairState;
}

export interface RoomAvailabilityQuery {
  date: string;
  hour: number;
  durationOptionId: string;
}

export interface RoomAvailability {
  room_id: string;
  date: string;
  hour: number;
  duration_option_id: string;
  duration_minutes: number;
  start_time: string;
  end_time: string;
  chairs: AvailabilityChair[];
}
