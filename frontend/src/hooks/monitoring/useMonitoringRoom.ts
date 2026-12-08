import { useCallback, useEffect, useState } from "react";
import * as roomsApi from "../../api/monitoring/rooms.api";
import type { MonitoringRoomDetail } from "../../types/monitoring-room";

export function useMonitoringRoom(id: string) {
  const [room, setRoom] = useState<MonitoringRoomDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      setRoom(await roomsApi.getMonitoringRoom(id));
    } catch (err) {
      setRoom(null);
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { room, loading, error, reload };
}
