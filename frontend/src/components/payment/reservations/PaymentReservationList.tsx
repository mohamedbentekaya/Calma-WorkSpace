import type {
  PaymentReservation,
  PaymentStatus,
} from "../../../types/payment-reservation";

type Props = {
  reservations: PaymentReservation[];
  onChangePayment: (
    reservation: PaymentReservation,
    paymentStatus: PaymentStatus,
  ) => Promise<void>;
  busyId: string | null;
};

function formatDateAndTime(startTime: string, endTime: string) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(start);

  const startTimeText = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(start);

  const endTimeText = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(end);

  return `${date}, ${startTimeText} to ${endTimeText}`;
}

function statusText(status: PaymentReservation["effective_status"]) {
  if (status === "pending_payment") return "Pending payment";
  if (status === "confirmed") return "Confirmed";
  if (status === "cancelled") return "Cancelled";
  return "Completed";
}

export default function PaymentReservationList({
  reservations,
  onChangePayment,
  busyId,
}: Props) {
  if (reservations.length === 0) {
    return <p className="empty-state">No reservations found.</p>;
  }

  return (
    <div className="payment-reservation-list">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Customer</th>
              <th scope="col">Room</th>
              <th scope="col">Date and time</th>
              <th scope="col">Chairs</th>
              <th scope="col">Total</th>
              <th scope="col">Status</th>
              <th scope="col">Payment</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((reservation) => (
              <tr key={reservation.id}>
                <td
                  className="payment-reservation-list__customer"
                  data-label="Customer"
                >
                  <strong>{reservation.customer_name}</strong>
                  <span>{reservation.customer_email}</span>
                </td>
                <td
                  className="payment-reservation-list__room"
                  data-label="Room"
                >
                  {reservation.room_name}
                </td>
                <td
                  className="payment-reservation-list__date"
                  data-label="Date and time"
                >
                  {formatDateAndTime(
                    reservation.start_time,
                    reservation.end_time,
                  )}
                </td>
                <td
                  className="payment-reservation-list__chairs"
                  data-label="Chairs"
                >
                  {reservation.chairs_count}
                </td>
                <td
                  className="payment-reservation-list__total"
                  data-label="Total"
                >
                  {reservation.total_amount} TND
                </td>
                <td
                  className="payment-reservation-list__status"
                  data-label="Status"
                >
                  <span className="badge badge--neutral">
                    {statusText(reservation.effective_status)}
                  </span>
                </td>
                <td
                  className="payment-reservation-list__payment"
                  data-label="Payment"
                >
                  <span className="badge badge--neutral">
                    {reservation.payment_status === "paid" ? "Paid" : "Unpaid"}
                  </span>
                </td>
                <td data-label="Actions">
                  {reservation.effective_status === "cancelled" ? (
                    "Cancelled, cannot change"
                  ) : (
                    <button
                      className={`button ${
                        reservation.payment_status === "paid"
                          ? "button--secondary"
                          : "button--primary"
                      }`}
                      type="button"
                      disabled={busyId === reservation.id}
                      aria-label={`Mark ${
                        reservation.payment_status === "paid"
                          ? "unpaid"
                          : "paid"
                      } for ${reservation.customer_name}`}
                      onClick={() =>
                        void onChangePayment(
                          reservation,
                          reservation.payment_status === "paid"
                            ? "unpaid"
                            : "paid",
                        )
                      }
                    >
                      {busyId === reservation.id
                        ? "Saving..."
                        : reservation.payment_status === "paid"
                          ? "Mark unpaid"
                          : "Mark paid"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
