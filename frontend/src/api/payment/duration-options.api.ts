// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type {
  CreateDurationOptionInput,
  DurationOption,
  PaymentRoom,
} from "../../types/duration-option";

export function getPaymentRooms() {
  return http<PaymentRoom[]>("/api/payment/rooms");
}

export function getRoomDurationOptions(roomId: string) {
  return http<DurationOption[]>(`/api/payment/rooms/${roomId}/duration-options`);
}

export function createDurationOption(roomId: string, input: CreateDurationOptionInput) {
  return http<DurationOption>(`/api/payment/rooms/${roomId}/duration-options`, {
    method: "POST",
    body: input,
  });
}

export function changeDurationOptionPrice(id: string, pricePerChair: string) {
  return http<DurationOption>(`/api/payment/duration-options/${id}`, {
    method: "PATCH",
    body: { price_per_chair: pricePerChair },
  });
}

export function setDurationOptionStatus(id: string, isActive: boolean) {
  return http<DurationOption>(`/api/payment/duration-options/${id}/status`, {
    method: "PATCH",
    body: { is_active: isActive },
  });
}
