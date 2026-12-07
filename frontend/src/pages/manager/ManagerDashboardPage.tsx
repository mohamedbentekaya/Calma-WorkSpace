import { Link } from "react-router-dom";
import { LuArrowLeft, LuDoorOpen, LuPackage } from "react-icons/lu";
import PageHeader from "../../components/shared/PageHeader";
import { authClient } from "../../lib/auth-client";

export default function ManagerDashboardPage() {
  const { data: session } = authClient.useSession();

  return (
    <div className="page dashboard-page">
      <PageHeader title="Manager Dashboard" description={<>Welcome, {session?.user.name}</>} />
      <div className="dashboard-tiles">
        <Link className="action-tile" to="/manager/rooms">
          <h2>
            <LuDoorOpen className="ui-icon" aria-hidden="true" focusable="false" />
            Rooms
          </h2>
          <p>Manage rooms and chair capacity.</p>
        </Link>
        <Link className="action-tile" to="/manager/equipment">
          <h2>
            <LuPackage className="ui-icon" aria-hidden="true" focusable="false" />
            Equipment
          </h2>
          <p>Manage room equipment.</p>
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