import { Link } from "react-router-dom";

export default function CustomerDashboardPage() {
  return (
    <div>
      <h1>Customer Dashboard</h1>
      <p>Rooms and reservations will be here.</p>
      <p>
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}