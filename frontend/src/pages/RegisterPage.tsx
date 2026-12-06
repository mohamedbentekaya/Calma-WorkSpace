import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "../lib/auth-client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileCategory, setProfileCategory] = useState("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      profileCategory,
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Registration failed");
      return;
    }

    navigate("/");
  }

  return (
    <div className="page auth-page">
      <h1>Create your account</h1>
      <form className="auth-form" onSubmit={handleSubmit}>
        <p className="form-field">
          <label htmlFor="register-name">Name</label>
          <br />
          <input id="register-name" aria-describedby={error ? "register-error" : undefined} value={name} onChange={(e) => setName(e.target.value)} required />
        </p>
        <p className="form-field">
          <label htmlFor="register-email">Email</label>
          <br />
          <input id="register-email" aria-describedby={error ? "register-error" : undefined} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </p>
        <p className="form-field">
          <label htmlFor="register-password">Password (min 8 characters)</label>
          <br />
          <input
            id="register-password"
            aria-describedby={error ? "register-error" : undefined}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </p>
        <p className="form-field">
          <label htmlFor="register-profile-category">I am a</label>
          <br />
          <select id="register-profile-category" className="field-control" aria-describedby={error ? "register-error" : undefined} value={profileCategory} onChange={(e) => setProfileCategory(e.target.value)}>
            <option value="student">Student</option>
            <option value="secondary_school_student">Secondary school student</option>
            <option value="developer">Developer</option>
            <option value="entrepreneur">Entrepreneur</option>
          </select>
        </p>
        {error && <p id="register-error" className="form-error">{error}</p>}
        <button className="button button--primary" type="submit" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
    </div>
  );
}