// HOOK = state + loading + error + actions. No JSX.
import { useCallback, useEffect, useRef, useState } from "react";
import * as paymentReservationsApi from "../../api/payment/payment-reservations.api";
import type {
  PaymentStatus,
  PaymentReservation,
  PaymentReservationFilters,
} from "../../types/payment-reservation";

const EMPTY_FILTERS: PaymentReservationFilters = {
  customer_name: "",
  date: "",
};

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export function usePaymentReservations() {
  const [reservations, setReservations] = useState<PaymentReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] =
    useState<PaymentReservationFilters>(EMPTY_FILTERS);
  const filtersRef = useRef<PaymentReservationFilters>(EMPTY_FILTERS);
  const requestId = useRef(0);

  const load = useCallback(async (filters: PaymentReservationFilters) => {
    const nextRequestId = ++requestId.current;
    setLoading(true);
    setError(null);

    try {
      const data = await paymentReservationsApi.getReservations(filters);
      if (nextRequestId === requestId.current) {
        setReservations(data);
      }
    } catch (err) {
      if (nextRequestId === requestId.current) {
        setError(getErrorMessage(err));
      }
      throw err;
    } finally {
      if (nextRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void load(EMPTY_FILTERS).catch(() => undefined);
  }, [load]);

  async function reload() {
    await load(filtersRef.current).catch(() => undefined);
  }

  async function search(filters: PaymentReservationFilters) {
    const nextFilters = {
      customer_name: filters.customer_name,
      date: filters.date,
    };
    filtersRef.current = nextFilters;
    setAppliedFilters(nextFilters);
    await load(nextFilters);
  }

  async function changePayment(id: string, paymentStatus: PaymentStatus) {
    const updatedReservation =
      await paymentReservationsApi.setReservationPayment(id, paymentStatus);
    setReservations((currentReservations) =>
      currentReservations.map((reservation) =>
        reservation.id === updatedReservation.id
          ? updatedReservation
          : reservation,
      ),
    );
  }

  return {
    reservations,
    loading,
    error,
    appliedFilters,
    reload,
    search,
    changePayment,
  };
}
