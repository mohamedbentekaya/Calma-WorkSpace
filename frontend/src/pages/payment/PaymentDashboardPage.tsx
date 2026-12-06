import { Link } from "react-router-dom";

export default function PaymentDashboardPage() {
  return (
    <div className="page dashboard-page">
      <h1>Payment Dashboard</h1>
      <p>Reservations and cash payments will be here.</p>
      <p className="page-nav">
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}