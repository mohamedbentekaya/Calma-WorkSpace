import { http } from "../../lib/http";
import type {
  CreateCustomerReservationInput,
  CreateCustomerReservationResponse,
  CustomerReservation,
} from "../../types/customer-reservation";

export function getMyReservations() {
  return http<CustomerReservation[]>("/api/customer/reservations");
}

export function createCustomerReservation(input: CreateCustomerReservationInput) {
  return http<CreateCustomerReservationResponse>("/api/customer/reservations", {
    method: "POST",
    body: input,
  });
}
