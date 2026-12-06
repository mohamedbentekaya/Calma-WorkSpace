import { Link } from "react-router-dom";
import { LuLogOut } from "react-icons/lu";
import { authClient } from "../../lib/auth-client";

type Props = {
  compact?: boolean;
};

const roleLabels: Record<string, string> = {
  manager: "Manager",
  payment_agent: "Payment agent",
  customer: "Customer",
  monitoring_agent: "Monitoring agent",
};

export default function UserStatus({ compact = false }: Props) {
  const { data, isPending } = authClient.useSession();
  const dashboardPaths: Record<string, string> = {
    manager: "/manager",
    payment_agent: "/payment",
    customer: "/customer",
    monitoring_agent: "/monitoring",
  };

  if (isPending) {
    if (compact) return null;
    return <p className="user-status state-message state-message--loading">Loading...</p>;
  }

  if (!data) {
    if (compact) return null;
    return (
      <p className="site-nav">
        <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
      </p>
    );
  }

  if (compact) {
    return (
      <div className="user-status user-status--compact">
        <div className="user-status__identity">
          <strong>{data.user.name}</strong>
          <span className="user-role">{roleLabels[data.user.role as string] ?? data.user.role}</span>
        </div>
        <button className="button button--secondary" onClick={() => authClient.signOut()}>
          <LuLogOut className="ui-icon" aria-hidden="true" focusable="false" />
          Logout
        </button>
      </div>
    );
  }

  return (
    <p className="site-nav">
      Logged in as <strong>{data.user.name}</strong> ({data.user.role}){" "}
      <button className="button button--secondary" onClick={() => authClient.signOut()}>
        <LuLogOut className="ui-icon" aria-hidden="true" focusable="false" />
        Logout
      </button>
      <Link to={dashboardPaths[data.user.role as string] ?? "/"}>My dashboard</Link>
    </p>
  );
}

