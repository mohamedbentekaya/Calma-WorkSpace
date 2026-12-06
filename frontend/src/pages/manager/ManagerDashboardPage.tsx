import { Link } from "react-router-dom";
import { authClient } from "../../lib/auth-client";

export default function ManagerDashboardPage() {
  const { data: session } = authClient.useSession();

  return (
    <div className="page dashboard-page">
      <h1>Manager Dashboard</h1>
      <p>Welcome, {session?.user.name}</p>

      <ul className="dashboard-links">
        <li>
          <Link to="/manager/rooms">Rooms</Link>
        </li>
        <li>Equipment (coming later)</li>
      </ul>

      <p className="page-nav">
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}