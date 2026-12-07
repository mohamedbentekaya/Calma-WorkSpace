import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { LuDoorOpen, LuLayoutDashboard, LuLogIn, LuPackage, LuUserPlus } from "react-icons/lu";
import { authClient } from "../../lib/auth-client";
import UserStatus from "./UserStatus";

type AppRole = "manager" | "payment" | "customer" | "monitoring";

type NavigationItem = {
  label: string;
  to: string;
  icon: ReactNode;
};

const roleNavigation: Record<AppRole, NavigationItem[]> = {
  manager: [
    {
      label: "Dashboard",
      to: "/manager",
      icon: <LuLayoutDashboard className="ui-icon" aria-hidden="true" focusable="false" />,
    },
    {
      label: "Rooms",
      to: "/manager/rooms",
      icon: <LuDoorOpen className="ui-icon" aria-hidden="true" focusable="false" />,
    },
    {
      label: "Equipment",
      to: "/manager/equipment",
      icon: <LuPackage className="ui-icon" aria-hidden="true" focusable="false" />,
    },
  ],
  payment: [
    {
      label: "Dashboard",
      to: "/payment",
      icon: <LuLayoutDashboard className="ui-icon" aria-hidden="true" focusable="false" />,
    },
  ],
  customer: [
    {
      label: "Dashboard",
      to: "/customer",
      icon: <LuLayoutDashboard className="ui-icon" aria-hidden="true" focusable="false" />,
    },
  ],
  monitoring: [
    {
      label: "Dashboard",
      to: "/monitoring",
      icon: <LuLayoutDashboard className="ui-icon" aria-hidden="true" focusable="false" />,
    },
  ],
};

const publicNavigation: NavigationItem[] = [
  {
    label: "Login",
    to: "/login",
    icon: <LuLogIn className="ui-icon" aria-hidden="true" focusable="false" />,
  },
  {
    label: "Register",
    to: "/register",
    icon: <LuUserPlus className="ui-icon" aria-hidden="true" focusable="false" />,
  },
];

type Props = {
  role?: AppRole;
  children: ReactNode;
};

export default function AppShell({ role, children }: Props) {
  const { data: session } = authClient.useSession();
  const navigation = role ? roleNavigation[role] : session ? [] : publicNavigation;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-shell__header">
        <Link className="app-shell__brand" to="/">
          Calma WorkSpace
        </Link>
        {navigation.length > 0 && (
          <nav className="app-shell__nav" aria-label="Primary navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) =>
                  isActive ? "app-shell__nav-link is-active" : "app-shell__nav-link"
                }
                end
                to={item.to}
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
        <div className="app-shell__account">
          <UserStatus compact />
        </div>
      </header>
      <main id="main" className="app-shell__main">
        {children}
      </main>
    </div>
  );
}
