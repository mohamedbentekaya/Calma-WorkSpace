import { useEffect, useRef } from "react";
import type { SyntheticEvent } from "react";
import type { CreateCustomerReservationResponse } from "../../../types/customer-reservation";
import "./customer-reservations.css";

type Props = {
  reservation: CreateCustomerReservationResponse;
  roomName: string;
  onDone: () => void;
};

function formatTunisTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReservationConfirmation({
  reservation,
  roomName,
  onDone,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const chairNumbers = reservation.chairs
    .map((chair) => chair.chair_number)
    .sort((left, right) => left - right)
    .join(", ");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleDialogCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onDone();
  }

  return (
    <dialog
      ref={dialogRef}
      className="customer-reservation__dialog"
      aria-labelledby="customer-reservation-confirmation-title"
      onCancel={handleDialogCancel}
    >
      <section className="auth-panel customer-reservation__panel customer-reservation__confirmation">
        <h2 id="customer-reservation-confirmation-title">Reservation created</h2>
        <p>
          <span className="badge customer-reservation__badge">Pending payment</span>
        </p>
        <dl className="customer-reservation__summary">
          <div>
            <dt>Room</dt>
            <dd>{roomName}</dd>
          </div>
          <div>
            <dt>Chairs</dt>
            <dd>{chairNumbers}</dd>
          </div>
          <div>
            <dt>Number of chairs</dt>
            <dd>{reservation.chairs_count}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {formatTunisTime(reservation.start_time)} to{" "}
              {formatTunisTime(reservation.end_time)}
            </dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{reservation.duration_minutes} min</dd>
          </div>
        </dl>
        <p className="customer-reservation__total">
          <strong>Total:</strong> {Number(reservation.total_amount).toFixed(3)} TND
        </p>
        <p>Pay in cash at the center to confirm your reservation.</p>
        <button className="button button--primary" type="button" onClick={onDone}>
          Reserve more chairs
        </button>
      </section>
    </dialog>
  );
}
