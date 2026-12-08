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
  chairs: CustomerReservationChair[];
}

export type ReservationStatus =
  | "pending_payment"
  | "confirmed"
  | "cancelled"
  | "completed";

export interface CustomerReservation {
  id: string;
  room_id: string;
  room_name: string;
  purpose: ReservationPurpose;
  status: "pending_payment" | "confirmed" | "cancelled";
  effective_status: ReservationStatus;
  payment_status: "unpaid" | "paid";
  start_time: string;
  end_time: string;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  paid_at: string | null;
  cancelled_at: string | null;
  created_at: string;
  chair_numbers: number[];
}

export interface CancelCustomerReservationResponse {
  id: string;
  status: "cancelled";
  effective_status: "cancelled";
  payment_status: "unpaid" | "paid";
  cancelled_at: string | null;
}
