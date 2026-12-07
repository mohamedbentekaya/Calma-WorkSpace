import { useId, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../../../lib/http";
import type { CreateDurationOptionInput } from "../../../types/duration-option";

type Props = {
  onSubmit: (input: CreateDurationOptionInput) => Promise<void>;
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

export default function DurationOptionForm({ onSubmit }: Props) {
  const idPrefix = useId();
  const durationId = `${idPrefix}-duration`;
  const priceId = `${idPrefix}-price`;
  const errorId = `${idPrefix}-error`;
  const [durationMinutes, setDurationMinutes] = useState("");
  const [pricePerChair, setPricePerChair] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<ValidationDetail[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setDetails([]);
    setSaving(true);

    try {
      await onSubmit({
        duration_minutes: Number(durationMinutes),
        price_per_chair: pricePerChair,
      });
      setDurationMinutes("");
      setPricePerChair("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      if (err instanceof ApiError) setDetails(getValidationDetails(err.details));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="duration-option-form" onSubmit={handleSubmit}>
      <h3>Add duration option</h3>
      <label className="form-field" htmlFor={durationId}>
        Duration (minutes)
        <input
          id={durationId}
          className="field-control"
          type="number"
          min={1}
          step={1}
          required
          value={durationMinutes}
          onChange={(event) => setDurationMinutes(event.target.value)}
        />
      </label>
      <label className="form-field" htmlFor={priceId}>
        Price per chair (TND)
        <input
          id={priceId}
          className="field-control"
          type="text"
          inputMode="decimal"
          required
          aria-describedby={error ? errorId : undefined}
          value={pricePerChair}
          onChange={(event) => setPricePerChair(event.target.value)}
        />
      </label>
      <button className="button button--primary" type="submit" disabled={saving}>
        {saving ? "Adding..." : "Add duration"}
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
