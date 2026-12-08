import { http } from "../../lib/http";
import type {
  RoomAvailability,
  RoomAvailabilityQuery,
} from "../../types/customer-availability";

export function getMonitoringAvailability(
  roomId: string,
  query: RoomAvailabilityQuery
) {
  const params = new URLSearchParams({
    date: query.date,
    hour: String(query.hour),
    duration_option_id: query.durationOptionId,
  });

  return http<RoomAvailability>(
    `/api/monitoring/rooms/${roomId}/availability?${params}`
  );
}
