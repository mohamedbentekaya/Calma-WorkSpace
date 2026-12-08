import { useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import CancelReservationDialog from "../../components/customer/reservations/CancelReservationDialog";
import CustomerReservationList from "../../components/customer/reservations/CustomerReservationList";
import PageHeader from "../../components/shared/PageHeader";
import { useCustomerReservations } from "../../hooks/customer/useCustomerReservations";
import { ApiError } from "../../lib/http";
import type { CustomerReservation } from "../../types/customer-reservation";

export default function CustomerReservationsPage() {
  const { reservations, loading, error, reload, cancelReservation } =
    useCustomerReservations();
  const [reservationToCancel, setReservationToCancel] =
    useState<CustomerReservation | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  async function handleConfirmCancel() {
    if (!reservationToCancel) return;

    setCancelling(true);
    setCancelError(null);
    try {
      await cancelReservation(reservationToCancel.id);
      setReservationToCancel(null);
    } catch (err) {
      setCancelError(
        err instanceof Error ? err.message : "Something went wrong"
      );
      if (
        err instanceof ApiError &&
        (err.status === 404 || err.status === 409)
      ) {
        void reload();
      }
    } finally {
      setCancelling(false);
    }
  }

  function handleCloseCancel() {
    if (cancelling) return;
    setReservationToCancel(null);
    setCancelError(null);
  }

  return (
    <div className="page customer-reservations-page">
      <p className="page-nav">
        <Link className="back-link" to="/customer">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to dashboard
        </Link>
      </p>
      <PageHeader
        title="My reservations"
        description="See your reservations and their status."
      />
      {loading && <p className="state-message state-message--loading">Loading...</p>}
      {error && <p className="form-error form-error--global">{error}</p>}
      {!loading && !error && (
        <CustomerReservationList
          reservations={reservations}
          onCancel={(reservation) => {
            setCancelError(null);
            setReservationToCancel(reservation);
          }}
        />
      )}
      {reservationToCancel && (
        <CancelReservationDialog
          roomName={reservationToCancel.room_name}
          startTime={reservationToCancel.start_time}
          endTime={reservationToCancel.end_time}
          chairNumbers={reservationToCancel.chair_numbers}
          saving={cancelling}
          error={cancelError}
          onConfirm={handleConfirmCancel}
          onClose={handleCloseCancel}
        />
      )}
    </div>
  );
}
