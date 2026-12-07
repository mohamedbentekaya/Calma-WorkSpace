import { Link } from "react-router-dom";
import { LuArrowLeft, LuClock, LuList } from "react-icons/lu";
import PageHeader from "../../components/shared/PageHeader";

export default function PaymentDashboardPage() {
  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Payment Dashboard"
        description="Reservations and cash payments will be here."
      />
      <div className="dashboard-tiles">
        <Link className="action-tile" to="/payment/duration-options">
          <h2>
            <LuClock className="ui-icon" aria-hidden="true" focusable="false" />
            Duration options and prices
          </h2>
          <p>Set duration options and per-chair prices for active rooms.</p>
        </Link>
        <Link className="action-tile" to="/payment/reservations">
          <h2>
            <LuList className="ui-icon" aria-hidden="true" focusable="false" />
            Reservations
          </h2>
          <p>Search reservations by customer name or date.</p>
        </Link>
      </div>
      <p className="dashboard-note">More tools are coming.</p>
      <p className="page-nav">
        <Link className="back-link" to="/">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to home
        </Link>
      </p>
    </div>
  );
}