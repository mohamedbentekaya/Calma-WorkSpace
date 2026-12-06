import { useState } from "react";
import { DEV_USERS } from "../../lib/dev-users";

type Props = {
  onSelect: (email: string, password: string) => void;
};

export default function DevUserPicker({ onSelect }: Props) {
  const [selected, setSelected] = useState("");
  const user = DEV_USERS.find((u) => u.email === selected);

  function handleChange(email: string) {
    setSelected(email);
    const u = DEV_USERS.find((x) => x.email === email);
    if (u) onSelect(u.email, u.password);
  }

  return (
    <div style={{ border: "2px dashed orange", padding: 8, marginBottom: 16 }}>
      <strong>DEV ONLY: quick login</strong>
      <div>
        <select value={selected} onChange={(e) => handleChange(e.target.value)}>
          <option value="">-- choose a test user --</option>
          {DEV_USERS.map((u) => (
            <option key={u.email} value={u.email}>
              [{u.role}] {u.label}
            </option>
          ))}
        </select>
      </div>
      {user && (
        <p>
          Role: <strong>{user.role}</strong>
          <br />
          Email: {user.email}
          <br />
          Password: {user.password}
        </p>
      )}
    </div>
  );
}