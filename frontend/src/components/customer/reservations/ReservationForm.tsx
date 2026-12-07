import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, SyntheticEvent } from "react";
import type { ReservationPurpose } from "../../../types/customer-reservation";
import "./customer-reservations.css";

type Props = {
  chairNumber: number;
  roomName: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  pricePerChair: string;
  saving: boolean;
  error: string | null;
  details: { field: string; message: string }[];
  onSubmit: (purpose: ReservationPurpose) => void;
  onCancel: () => void;
};

function isReservationPurpose(value: string): value is ReservationPurpose {
  return [
    "personal_revision",
    "personal_work",
    "meeting",
    "group_training",
  ].some((purpose) => purpose === value);
}

function formatTunisTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReservationForm({
  chairNumber,
  roomName,
  startTime,
  endTime,
  durationMinutes,
  pricePerChair,
  saving,
  error,
  details,
  onSubmit,
  onCancel,
}: Props) {
  const purposeId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [purpose, setPurpose] = useState<ReservationPurpose>("personal_revision");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(purpose);
  }

  function handleDialogCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onCancel();
  }

  return (
    <dialog
      ref={dialogRef}
      className="customer-reservation__dialog"
      aria-label={`Reserve chair ${chairNumber}`}
      onCancel={handleDialogCancel}
    >
      <section
        className="auth-panel customer-reservation__panel"
        aria-label="Reserve this chair"
      >
        <h2>Reserve chair {chairNumber}</h2>
        <dl className="customer-reservation__summary">
          <div>
            <dt>Room</dt>
            <dd>{roomName}</dd>
          </div>
          <div>
            <dt>Chair</dt>
            <dd>{chairNumber}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {formatTunisTime(startTime)} to {formatTunisTime(endTime)}
            </dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{durationMinutes} min</dd>
          </div>
          <div>
            <dt>Price per chair</dt>
            <dd>{Number(pricePerChair).toFixed(3)} TND</dd>
          </div>
        </dl>

        <form onSubmit={handleSubmit}>
          <div className="form-field customer-reservation__field">
            <label htmlFor={purposeId}>Purpose</label>
            <select
              id={purposeId}
              className="field-control"
              value={purpose}
              onChange={(event) => {
                const nextPurpose = event.target.value;
                if (isReservationPurpose(nextPurpose)) setPurpose(nextPurpose);
              }}
              aria-describedby={error ? `${purposeId}-error` : undefined}
            >
              <option value="personal_revision">Personal revision</option>
              <option value="personal_work">Personal work</option>
              <option value="meeting">Meeting</option>
              <option value="group_training">Group training</option>
            </select>
            {error && (
              <p id={`${purposeId}-error`} className="form-error" role="alert">
                {error}
              </p>
            )}
            {details.length > 0 && (
              <ul className="form-error-list">
                {details.map((detail, index) => (
                  <li key={`${detail.field}-${index}`}>
                    {detail.field}: {detail.message}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="customer-reservation__actions">
            <button className="button button--primary" type="submit" disabled={saving}>
              {saving ? "Reserving..." : "Reserve chair"}
            </button>
            <button className="button button--secondary" type="button" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </dialog>
  );
}
