export type ReservationEffectiveStatus =
  | "pending_payment"
  | "confirmed"
  | "cancelled"
  | "completed";

export type PaymentStatus = "paid" | "unpaid";

export type ReservationPaymentStatus = PaymentStatus;

export interface PaymentReservation {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  room_id: string;
  room_name: string;
  purpose: string;
  start_time: string;
  end_time: string;
  status: "pending_payment" | "confirmed" | "cancelled";
  effective_status: ReservationEffectiveStatus;
  payment_status: ReservationPaymentStatus;
  paid_at: string | null;
  duration_minutes: number;
  price_per_chair: string;
  chairs_count: number;
  total_amount: string;
  cancelled_at: string | null;
  created_at: string;
}

export interface PaymentReservationFilters {
  customer_name: string;
  date: string;
}
