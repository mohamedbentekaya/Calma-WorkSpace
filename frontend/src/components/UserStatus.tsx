import { Link } from "react-router-dom";
import { authClient } from "../lib/auth-client";

export default function UserStatus() {
  const { data, isPending } = authClient.useSession();

  if (isPending) {
    return <p>Loading...</p>;
  }

  if (!data) {
    return (
      <p>
        <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
      </p>
    );
  }

  return (
    <p>
      Logged in as <strong>{data.user.name}</strong> ({data.user.role}){" "}
      <button onClick={() => authClient.signOut()}>Logout</button>
    </p>
  );
}