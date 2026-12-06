import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import PageHeader from "../../components/shared/PageHeader";

export default function CustomerDashboardPage() {
  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Customer Dashboard"
        description="Rooms and reservations will be here."
      />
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