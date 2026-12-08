import { http } from "../../lib/http";
import type {
  CreateCustomerReservationInput,
  CreateCustomerReservationResponse,
  CancelCustomerReservationResponse,
  CustomerReservation,
} from "../../types/customer-reservation";

export function getMyReservations() {
  return http<CustomerReservation[]>("/api/customer/reservations");
}

export function cancelCustomerReservation(id: string) {
  return http<CancelCustomerReservationResponse>(
    `/api/customer/reservations/${id}/cancel`,
    { method: "PATCH" }
  );
}

export function createCustomerReservation(input: CreateCustomerReservationInput) {
  return http<CreateCustomerReservationResponse>("/api/customer/reservations", {
    method: "POST",
    body: input,
  });
}
