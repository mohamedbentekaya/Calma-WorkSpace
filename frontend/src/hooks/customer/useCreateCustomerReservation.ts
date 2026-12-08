import { useState } from "react";
import * as reservationsApi from "../../api/customer/reservations.api";
import type {
  CreateCustomerReservationInput,
  CreateCustomerReservationResponse,
} from "../../types/customer-reservation";

export function useCreateCustomerReservation() {
  const [saving, setSaving] = useState(false);

  async function createReservation(input: CreateCustomerReservationInput) {
    setSaving(true);
    try {
      return await reservationsApi.createCustomerReservation(input);
    } finally {
      setSaving(false);
    }
  }

  return { createReservation, saving };
}
