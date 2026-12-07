// API = one function per endpoint. Only http(), no state, no JSX.
import { http } from "../../lib/http";
import type { Equipment } from "../../types/equipment";

export function getEquipment() {
  return http<Equipment[]>("/api/manager/equipment");
}

export function createEquipment(name: string) {
  return http<Equipment>("/api/manager/equipment", {
    method: "POST",
    body: { name },
  });
}

export function renameEquipment(id: string, name: string) {
  return http<Equipment>(`/api/manager/equipment/${id}`, {
    method: "PATCH",
    body: { name },
  });
}

export function deleteEquipment(id: string) {
  return http<{ deleted: boolean }>(`/api/manager/equipment/${id}`, {
    method: "DELETE",
  });
}
