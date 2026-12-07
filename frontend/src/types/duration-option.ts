// Same shape as the JSON the backend sends for payment rooms and duration options.
export interface PaymentRoom {
  id: string;
  name: string;
}

export interface DurationOption {
  id: string;
  room_id: string;
  duration_minutes: number;
  price_per_chair: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateDurationOptionInput {
  duration_minutes: number;
  price_per_chair: string;
}
