export type ReservationPurpose =
  | "personal_revision"
  | "personal_work"
  | "meeting"
  | "group_training";

export interface CreateCustomerReservationInput {
  room_id: string;
  duration_option_id: string;
  purpose: ReservationPurpose;
  date: string;
  hour: number;
  chair_ids: string[];
}

export interface CustomerReservationChair {
  id: string;
  chair_number: number;
}

export interface CreateCustomerReservationResponse {
  id: string;
  room_id: string;
  duration_option_id: string;
  purpose: ReservationPurpose;
  status: "pending_payment";
  payment_status: "unpaid";
  start_time: string;
  end_time: string;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  created_at: string;
  chairs: [CustomerReservationChair];
}
