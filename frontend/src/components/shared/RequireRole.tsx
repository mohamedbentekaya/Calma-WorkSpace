import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { authClient } from "../../lib/auth-client";

type Props = {
  roles: string[];
  children: ReactNode;
};

export default function RequireRole({ roles, children }: Props) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <p className="state-message state-message--loading">Loading...</p>;

  if (!session) return <Navigate to="/login" replace />;

  if (!roles.includes(session.user.role as string)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}