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
    <div style={{ maxWidth: 400, margin: "40px auto" }}>
      <h1>Create your account</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label>Name</label>
          <br />
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </p>
        <p>
          <label>Email</label>
          <br />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </p>
        <p>
          <label>Password (min 8 characters)</label>
          <br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            required
          />
        </p>
        <p>
          <label>I am a</label>
          <br />
          <select value={profileCategory} onChange={(e) => setProfileCategory(e.target.value)}>
            <option value="student">Student</option>
            <option value="secondary_school_student">Secondary school student</option>
            <option value="developer">Developer</option>
            <option value="entrepreneur">Entrepreneur</option>
          </select>
        </p>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Register"}
        </button>
      </form>
    </div>
  );
}