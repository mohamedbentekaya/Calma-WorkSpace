// Same shape as the JSON the backend sends for a room.
export interface Room {
  id: string;
  name: string;
  room_type: string;
  description: string | null;
  rows_count: number;
  chairs_per_row: number;
  capacity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// What the create form sends (same as the backend createRoomBody).
export interface CreateRoomInput {
  name: string;
  room_type: string;
  description?: string;
  rows_count: number;
  chairs_per_row: number;
}

export interface UpdateRoomInput {
  name: string;
  room_type: string;
  description: string;
}