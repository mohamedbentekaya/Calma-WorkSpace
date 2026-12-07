// PAGE = call one hook, place the components. No fetch here.
import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import PaymentReservationFilters from "../../components/payment/reservations/PaymentReservationFilters";
import PaymentReservationList from "../../components/payment/reservations/PaymentReservationList";
import PageHeader from "../../components/shared/PageHeader";
import { usePaymentReservations } from "../../hooks/payment/usePaymentReservations";

export default function PaymentReservationsPage() {
  const {
    reservations,
    loading,
    error,
    appliedFilters,
    reload,
    search,
  } = usePaymentReservations();

  return (
    <div className="page payment-reservations-page">
      <p className="page-nav">
        <Link className="back-link" to="/payment">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to dashboard
        </Link>
      </p>
      <PageHeader
        title="Reservations"
        description="Search reservations by customer name or date."
      />

      <PaymentReservationFilters
        appliedFilters={appliedFilters}
        onSearch={search}
        onClear={() =>
          search({
            customer_name: "",
            date: "",
          })
        }
      />

      {loading && (
        <p className="state-message state-message--loading">Loading...</p>
      )}
      {error && (
        <div>
          <p className="form-error form-error--global" role="alert">
            {error}
          </p>
          <button
            className="button button--secondary"
            type="button"
            onClick={() => void reload()}
          >
            Try again
          </button>
        </div>
      )}
      {!loading && !error && (
        <>
          <PaymentReservationList reservations={reservations} />
          {reservations.length === 200 && (
            <p className="dashboard-note">
              Showing the first 200 results. Use the filters to narrow down.
            </p>
          )}
        </>
      )}
    </div>
  );
}
