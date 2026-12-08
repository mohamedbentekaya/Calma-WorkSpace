import { useCallback, useEffect, useState } from "react";
import * as availabilityApi from "../../api/monitoring/availability.api";
import type {
  RoomAvailability,
  RoomAvailabilityQuery,
} from "../../types/customer-availability";

export function useMonitoringAvailability(
  roomId: string,
  query: RoomAvailabilityQuery | null
) {
  const [availability, setAvailability] = useState<RoomAvailability | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const date = query?.date;
  const hour = query?.hour;
  const durationOptionId = query?.durationOptionId;
  const reload = useCallback(() => setReloadKey((current) => current + 1), []);

  useEffect(() => {
    if (date === undefined || hour === undefined || durationOptionId === undefined) {
      setAvailability(null);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setAvailability(null);
    setLoading(true);
    setError(null);

    availabilityApi
      .getMonitoringAvailability(roomId, { date, hour, durationOptionId })
      .then((result) => {
        if (!cancelled) setAvailability(result);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [roomId, date, hour, durationOptionId, reloadKey]);

  return { availability, loading, error, reload };
}
