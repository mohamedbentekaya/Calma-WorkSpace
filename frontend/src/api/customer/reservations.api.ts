import { http } from "../../lib/http";
import type {
  CreateCustomerReservationInput,
  CreateCustomerReservationResponse,
} from "../../types/customer-reservation";

export function createCustomerReservation(input: CreateCustomerReservationInput) {
  return http<CreateCustomerReservationResponse>("/api/customer/reservations", {
    method: "POST",
    body: input,
  });
}
