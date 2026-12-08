import { Link } from "react-router-dom";
import { LuArrowLeft, LuCalendarCheck, LuDoorOpen } from "react-icons/lu";
import PageHeader from "../../components/shared/PageHeader";

export default function CustomerDashboardPage() {
  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Customer Dashboard"
        description="Browse rooms and see your reservations."
      />
      <div className="dashboard-tiles">
        <Link className="action-tile" to="/customer/rooms">
          <h2>
            <LuDoorOpen className="ui-icon" aria-hidden="true" focusable="false" />
            Rooms
          </h2>
          <p>See rooms, equipment and prices.</p>
        </Link>
        <Link className="action-tile" to="/customer/reservations">
          <h2>
            <LuCalendarCheck className="ui-icon" aria-hidden="true" focusable="false" />
            My reservations
          </h2>
          <p>See your reservations and their status.</p>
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