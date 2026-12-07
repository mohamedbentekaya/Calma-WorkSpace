import { useId, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../../../lib/http";

type Props = {
  onSubmit: (name: string) => Promise<void>;
};

type ValidationDetail = {
  field: string;
  message: string;
};

function getValidationDetails(details: unknown): ValidationDetail[] {
  if (!Array.isArray(details)) return [];

  return details.filter(
    (detail): detail is ValidationDetail =>
      typeof detail === "object" &&
      detail !== null &&
      "field" in detail &&
      typeof detail.field === "string" &&
      "message" in detail &&
      typeof detail.message === "string",
  );
}

export default function EquipmentForm({ onSubmit }: Props) {
  const idPrefix = useId();
  const nameId = `${idPrefix}-name`;
  const errorId = `${idPrefix}-error`;
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<ValidationDetail[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setDetails([]);
    setSaving(true);

    try {
      await onSubmit(name);
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      if (err instanceof ApiError) setDetails(getValidationDetails(err.details));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="equipment-form" onSubmit={handleSubmit}>
      <h3>New equipment</h3>
      <div className="form-field">
        <label htmlFor={nameId}>Name</label>
        <input
          id={nameId}
          className="field-control"
          aria-describedby={error ? errorId : undefined}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </div>
      <button className="button button--primary" type="submit" disabled={saving}>
        {saving ? "Adding..." : "Add equipment"}
      </button>

      {error && (
        <p id={errorId} className="form-error form-error--global" role="alert">
          {error}
        </p>
      )}
      {details.length > 0 && (
        <ul className="form-error-list form-error--global">
          {details.map((detail, index) => (
            <li key={`${detail.field}-${index}`}>
              {detail.field}: {detail.message}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
