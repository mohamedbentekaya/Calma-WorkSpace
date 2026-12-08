import { http } from "../../lib/http";
import type { CustomerRoom, CustomerRoomDetail } from "../../types/customer-room";

export function getCustomerRooms() {
  return http<CustomerRoom[]>("/api/customer/rooms");
}

export function getCustomerRoom(id: string) {
  return http<CustomerRoomDetail>(`/api/customer/rooms/${id}`);
}
