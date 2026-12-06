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
    <div className="dev-user-picker">
      <strong className="dev-user-picker__title">DEV ONLY: quick login</strong>
      <div>
        <select className="field-control" value={selected} onChange={(e) => handleChange(e.target.value)}>
          <option value="">-- choose a test user --</option>
          {DEV_USERS.map((u) => (
            <option key={u.email} value={u.email}>
              [{u.role}] {u.label}
            </option>
          ))}
        </select>
      </div>
      {user && (
        <p className="dev-user-picker__details">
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