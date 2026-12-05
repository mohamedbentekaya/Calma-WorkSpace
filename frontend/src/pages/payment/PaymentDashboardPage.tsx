import { Link } from "react-router-dom";

export default function PaymentDashboardPage() {
  return (
    <div>
      <h1>Payment Dashboard</h1>
      <p>Reservations and cash payments will be here.</p>
      <p>
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}