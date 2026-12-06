import { Link } from "react-router-dom";
import { authClient } from "../../lib/auth-client";

export default function ManagerDashboardPage() {
  const { data: session } = authClient.useSession();

  return (
    <div>
      <h1>Manager Dashboard</h1>
      <p>Welcome, {session?.user.name}</p>

      <ul>
        <li>
          <Link to="/manager/rooms">Rooms</Link>
        </li>
        <li>Equipment (coming later)</li>
      </ul>

      <p>
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}