import { useCallback, useEffect, useState } from "react";
import * as roomsApi from "../../api/monitoring/rooms.api";
import type { MonitoringRoom } from "../../types/monitoring-room";

export function useMonitoringRooms() {
  const [rooms, setRooms] = useState<MonitoringRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      setRooms(await roomsApi.getMonitoringRooms());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { rooms, loading, error, reload };
}
