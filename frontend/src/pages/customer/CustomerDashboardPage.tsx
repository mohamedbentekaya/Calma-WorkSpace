import { Link } from "react-router-dom";
import { LuArrowLeft, LuDoorOpen } from "react-icons/lu";
import PageHeader from "../../components/shared/PageHeader";

export default function CustomerDashboardPage() {
  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Customer Dashboard"
        description="Browse rooms and see their equipment and prices."
      />
      <div className="dashboard-tiles">
        <Link className="action-tile" to="/customer/rooms">
          <h2>
            <LuDoorOpen className="ui-icon" aria-hidden="true" focusable="false" />
            Rooms
          </h2>
          <p>See rooms, equipment and prices.</p>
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