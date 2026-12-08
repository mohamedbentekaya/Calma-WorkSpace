import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import CustomerReservationList from "../../components/customer/reservations/CustomerReservationList";
import PageHeader from "../../components/shared/PageHeader";
import { useCustomerReservations } from "../../hooks/customer/useCustomerReservations";

export default function CustomerReservationsPage() {
  const { reservations, loading, error } = useCustomerReservations();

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
      {!loading && !error && <CustomerReservationList reservations={reservations} />}
    </div>
  );
}
