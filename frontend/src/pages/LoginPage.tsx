import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuLogIn } from "react-icons/lu";
import { authClient } from "../lib/auth-client";
import AppShell from "../components/shared/AppShell";
import DevUserPicker from "../components/shared/DevUserPicker";
import PageHeader from "../components/shared/PageHeader";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await authClient.signIn.email({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message || "Login failed");
      return;
    }

    navigate("/");
  }

  return (
    <AppShell>
      <div className="auth-layout">
        <section className="auth-panel">
          <PageHeader title="Login" />
          {import.meta.env.DEV && (
            <DevUserPicker
              onSelect={(email, password) => {
                setEmail(email);
                setPassword(password);
              }}
            />
          )}
          <form className="auth-form" onSubmit={handleSubmit}>
            <p className="form-field">
              <label htmlFor="login-email">Email</label>
              <br />
              <input id="login-email" aria-describedby={error ? "login-error" : undefined} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </p>
            <p className="form-field">
              <label htmlFor="login-password">Password</label>
              <br />
              <input id="login-password" aria-describedby={error ? "login-error" : undefined} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </p>
            {error && <p id="login-error" className="form-error">{error}</p>}
            <button className="button button--primary" type="submit" disabled={loading}>
              <LuLogIn className="ui-icon" aria-hidden="true" focusable="false" />
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="auth-switch">
            No account? <Link to="/register">Register</Link>
          </p>
        </section>
      </div>
    </AppShell>
  );
}