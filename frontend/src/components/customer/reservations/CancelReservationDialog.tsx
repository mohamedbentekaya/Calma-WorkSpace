import { useEffect, useId, useRef } from "react";
import type { SyntheticEvent } from "react";
import "./customer-reservations.css";

type Props = {
  roomName: string;
  startTime: string;
  endTime: string;
  chairNumbers: number[];
  saving: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
};

function formatTunisDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Africa/Tunis",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTunisTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CancelReservationDialog({
  roomName,
  startTime,
  endTime,
  chairNumbers,
  saving,
  error,
  onConfirm,
  onClose,
}: Props) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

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
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="customer-reservation__dialog"
      aria-labelledby={titleId}
      onCancel={handleDialogCancel}
    >
      <section className="auth-panel customer-reservation__panel">
        <h2 id={titleId}>Cancel this reservation?</h2>
        <dl className="customer-reservation__summary">
          <div>
            <dt>Room</dt>
            <dd>{roomName}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{formatTunisDate(startTime)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              {formatTunisTime(startTime)} to {formatTunisTime(endTime)}
            </dd>
          </div>
          <div>
            <dt>Chairs</dt>
            <dd>{chairNumbers.join(", ")}</dd>
          </div>
        </dl>
        <p>The chairs will become available again.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="customer-reservation__actions">
          <button
            className="button button--danger"
            type="button"
            disabled={saving}
            onClick={onConfirm}
          >
            {saving ? "Cancelling..." : "Cancel reservation"}
          </button>
          <button
            className="button button--secondary"
            type="button"
            onClick={onClose}
          >
            Keep reservation
          </button>
        </div>
      </section>
    </dialog>
  );
}
