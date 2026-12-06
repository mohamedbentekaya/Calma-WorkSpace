import { Link } from "react-router-dom";
import { authClient } from "../../lib/auth-client";

export default function UserStatus() {
  const { data, isPending } = authClient.useSession();
  const dashboardPaths: Record<string, string> = {
    manager: "/manager",
    payment_agent: "/payment",
    customer: "/customer",
    monitoring_agent: "/monitoring",
  };

  if (isPending) {
    return <p className="user-status state-message state-message--loading">Loading...</p>;
  }

  if (!data) {
    return (
      <p className="site-nav">
        <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
      </p>
    );
  }

  return (
    <p className="site-nav">
      Logged in as <strong>{data.user.name}</strong> ({data.user.role}){" "}
      <button className="button button--secondary" onClick={() => authClient.signOut()}>Logout</button>
      <Link to={dashboardPaths[data.user.role as string] ?? "/"}>My dashboard</Link>
    </p>
  );
}

