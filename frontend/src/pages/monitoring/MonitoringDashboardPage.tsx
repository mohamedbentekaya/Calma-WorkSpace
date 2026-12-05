import { Link } from "react-router-dom";

export default function MonitoringDashboardPage() {
  return (
    <div>
      <h1>Monitoring Dashboard</h1>
      <p>The occupancy map will be here.</p>
      <p>
        <Link to="/">Back to home</Link>
      </p>
    </div>
  );
}