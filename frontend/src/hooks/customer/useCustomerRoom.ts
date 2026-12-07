import { useCallback, useEffect, useState } from "react";
import * as roomsApi from "../../api/customer/rooms.api";
import type { CustomerRoomDetail } from "../../types/customer-room";

export function useCustomerRoom(id: string) {
  const [room, setRoom] = useState<CustomerRoomDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      setRoom(await roomsApi.getCustomerRoom(id));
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
