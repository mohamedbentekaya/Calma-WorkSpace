export interface CustomerRoomEquipment {
  id: string;
  name: string;
}

export interface CustomerRoomDurationOption {
  id: string;
  duration_minutes: number;
  price_per_chair: string;
}

export interface CustomerRoom {
  id: string;
  name: string;
  room_type: string;
  description: string | null;
  rows_count: number;
  chairs_per_row: number;
  capacity: number;
  equipment: CustomerRoomEquipment[];
}

export interface CustomerRoomDetail extends CustomerRoom {
  duration_options: CustomerRoomDurationOption[];
}
