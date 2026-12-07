// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type {
  PaymentReservation,
  PaymentReservationFilters,
} from "../../types/payment-reservation";

export function getReservations(filters: PaymentReservationFilters = {
  customer_name: "",
  date: "",
}) {
  const params = new URLSearchParams();

  if (filters.customer_name.trim()) {
    params.set("customer_name", filters.customer_name.trim());
  }
  if (filters.date) {
    params.set("date", filters.date);
  }

  const query = params.toString();
  return http<PaymentReservation[]>(
    `/api/payment/reservations${query ? `?${query}` : ""}`,
  );
}
