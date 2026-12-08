import { useCallback, useEffect, useState } from "react";
import * as reservationsApi from "../../api/customer/reservations.api";
import type { CustomerReservation } from "../../types/customer-reservation";

export function useCustomerReservations() {
  const [reservations, setReservations] = useState<CustomerReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      setReservations(await reservationsApi.getMyReservations());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelReservation = useCallback(
    async (id: string) => {
      const reservation = await reservationsApi.cancelCustomerReservation(id);
      await reload();
      return reservation;
    },
    [reload]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  return { reservations, loading, error, reload, cancelReservation };
}
