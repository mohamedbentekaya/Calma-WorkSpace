import { useCallback, useEffect, useState } from "react";
import * as roomsApi from "../../api/customer/rooms.api";
import type { CustomerRoom } from "../../types/customer-room";

export function useCustomerRooms() {
  const [rooms, setRooms] = useState<CustomerRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      setRooms(await roomsApi.getCustomerRooms());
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
