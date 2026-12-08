import { Link } from "react-router-dom";
import type { CustomerReservation, ReservationPurpose } from "../../../types/customer-reservation";
import ReservationStatusBadge from "./ReservationStatusBadge";
import "./customer-reservations.css";

type Props = {
  reservations: CustomerReservation[];
  onCancel?: (reservation: CustomerReservation) => void;
};

const purposeLabels: Record<ReservationPurpose, string> = {
  personal_revision: "Personal revision",
  personal_work: "Personal work",
  meeting: "Meeting",
  group_training: "Group training",
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Africa/Tunis",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CustomerReservationList({
  reservations,
  onCancel,
}: Props) {
  if (reservations.length === 0) {
    return (
      <>
        <p className="empty-state">You have no reservations yet.</p>
        <Link className="button button--primary" to="/customer/rooms">
          Browse rooms
        </Link>
      </>
    );
  }

  return (
    <ul className="customer-reservation__list">
      {reservations.map((reservation) => (
        <li key={reservation.id} className="customer-reservation__item">
          <div className="customer-reservation__heading">
            <h2>{reservation.room_name}</h2>
            <ReservationStatusBadge status={reservation.effective_status} />
          </div>
          <dl className="customer-reservation__details">
            <div>
              <dt>Date</dt>
              <dd>{formatDate(reservation.start_time)}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>
                {formatTime(reservation.start_time)} to {formatTime(reservation.end_time)}
              </dd>
            </div>
            <div>
              <dt>Chairs</dt>
              <dd>
                {reservation.chair_numbers.join(", ")} ({reservation.chairs_count}{" "}
                {reservation.chairs_count === 1 ? "chair" : "chairs"})
              </dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{reservation.duration_minutes} min</dd>
            </div>
            <div>
              <dt>Purpose</dt>
              <dd>{purposeLabels[reservation.purpose]}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{reservation.payment_status === "paid" ? "Paid" : "Unpaid"}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{Number(reservation.total_amount).toFixed(3)} TND</dd>
            </div>
          </dl>
          {reservation.effective_status === "pending_payment" && (
            <div className="customer-reservation__item-actions">
              <p className="customer-reservation__note">
                Pay in cash at the center to confirm your reservation.
              </p>
              {onCancel &&
                new Date(reservation.start_time) > new Date() && (
                  <button
                    className="button button--secondary"
                    type="button"
                    aria-label={`Cancel reservation, ${reservation.room_name}, ${formatDate(
                      reservation.start_time
                    )} ${formatTime(reservation.start_time)}`}
                    onClick={() => onCancel(reservation)}
                  >
                    Cancel reservation
                  </button>
                )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
