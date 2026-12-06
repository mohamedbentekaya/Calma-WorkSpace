import { Link } from "react-router-dom";
import { LuLogIn, LuUserPlus } from "react-icons/lu";
import AppShell from "../components/shared/AppShell";
import PageHeader from "../components/shared/PageHeader";
import { authClient } from "../lib/auth-client";

export default function HomePage() {
  const { data: session } = authClient.useSession();
  const dashboardPaths: Record<string, string> = {
    manager: "/manager",
    payment_agent: "/payment",
    customer: "/customer",
    monitoring_agent: "/monitoring",
  };
  const dashboardPath = session?.user.role ? dashboardPaths[session.user.role] : undefined;

  return (
    <AppShell>
      <div className="home">
        <section className="home-hero">
          <PageHeader
            title="Calma WorkSpace"
            description="Reserve a room or a chair at a study center and coworking space."
            action={
              dashboardPath ? (
                <Link className="button button--primary" to={dashboardPath}>
                  Go to my dashboard
                </Link>
              ) : (
                <div className="home-actions">
                  <Link className="button button--primary" to="/register">
                    <LuUserPlus className="ui-icon" aria-hidden="true" focusable="false" />
                    Register
                  </Link>
                  <Link className="button button--secondary" to="/login">
                    <LuLogIn className="ui-icon" aria-hidden="true" focusable="false" />
                    Login
                  </Link>
                </div>
              )
            }
          />
        </section>
        <section className="home-steps">
          <h2>How it works</h2>
          <ol className="steps-list">
            <li>
              <span className="step-number">01</span>
              <div>
                <h3>Choose a room</h3>
                <p>Find a space for your visit.</p>
              </div>
            </li>
            <li>
              <span className="step-number">02</span>
              <div>
                <h3>Choose your chairs</h3>
                <p>Choose the chairs you need.</p>
              </div>
            </li>
            <li>
              <span className="step-number">03</span>
              <div>
                <h3>Pay in cash at the center</h3>
                <p>Pay in cash when you arrive.</p>
              </div>
            </li>
          </ol>
        </section>
        <section className="home-bookings">
          <h2>What you can book</h2>
          <ul className="booking-list">
            <li>
              <h3>Personal revision</h3>
              <p>A place for focused study.</p>
            </li>
            <li>
              <h3>Personal work</h3>
              <p>A seat for focused work.</p>
            </li>
            <li>
              <h3>Meetings</h3>
              <p>A room to meet with others.</p>
            </li>
            <li>
              <h3>Group training</h3>
              <p>Space for a group learning session.</p>
            </li>
          </ul>
        </section>
        <footer className="home-footer">
          <strong>Calma WorkSpace</strong>
          <p>A study center and coworking space.</p>
        </footer>
      </div>
    </AppShell>
  );
}