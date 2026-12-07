import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../../../lib/http";
import type { Room } from "../../../types/room";
import type {
  RoomDimensionsResult,
  RoomDimensionsSummary,
} from "../../../types/room-dimensions";

type Props = {
  room: Room;
  onSave: (rows: number, perRow: number) => Promise<RoomDimensionsResult>;
};

type ValidationDetail = { field: string; message: string };

function isValidationDetail(value: unknown): value is ValidationDetail {
  return (
    typeof value === "object" &&
    value !== null &&
    "field" in value &&
    typeof value.field === "string" &&
    "message" in value &&
    typeof value.message === "string"
  );
}

export default function RoomDimensionsForm({ room, onSave }: Props) {
  const idPrefix = useId();
  const rowsId = `${idPrefix}-rows`;
  const chairsPerRowId = `${idPrefix}-chairs-per-row`;
  const errorId = `${idPrefix}-error`;
  const [rows, setRows] = useState(String(room.rows_count));
  const [chairsPerRow, setChairsPerRow] = useState(String(room.chairs_per_row));
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<ValidationDetail[]>([]);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<RoomDimensionsResult | null>(null);
  const newCapacity = Number(rows) * Number(chairsPerRow);

  useEffect(() => {
    setRows(String(room.rows_count));
    setChairsPerRow(String(room.chairs_per_row));
  }, [room.id, room.rows_count, room.chairs_per_row]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setDetails([]);
    setResult(null);
    setSaving(true);

    try {
      setResult(await onSave(Number(rows), Number(chairsPerRow)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      if (
        err instanceof ApiError &&
        Array.isArray(err.details) &&
        err.details.every(isValidationDetail)
      ) {
        setDetails(err.details);
      }
    } finally {
      setSaving(false);
    }
  }

  const summaryLines: [keyof RoomDimensionsSummary, string][] = [
    ["chairs_created", "Chairs created"],
    ["chairs_reactivated", "Chairs reactivated"],
    ["chairs_deactivated", "Chairs deactivated"],
    ["chairs_renumbered", "Chairs renumbered"],
  ];
  const hasChairChanges = result
    ? summaryLines.some(([key]) => result.summary[key] > 0)
    : false;

  return (
    <form className="room-dimensions-form" onSubmit={handleSubmit}>
      <p className="room-dimensions-form__current-grid">
        Current grid: {room.rows_count} x {room.chairs_per_row}, capacity {room.capacity}
      </p>
      <div className="room-dimensions-form__fields">
        <label className="form-field" htmlFor={rowsId}>
          Rows
          <input
            id={rowsId}
            className="field-control"
            aria-describedby={error ? errorId : undefined}
            type="number"
            min={1}
            max={20}
            step={1}
            required
            value={rows}
            onChange={(event) => setRows(event.target.value)}
          />
        </label>
        <label className="form-field" htmlFor={chairsPerRowId}>
          Chairs per row
          <input
            id={chairsPerRowId}
            className="field-control"
            aria-describedby={error ? errorId : undefined}
            type="number"
            min={1}
            max={20}
            step={1}
            required
            value={chairsPerRow}
            onChange={(event) => setChairsPerRow(event.target.value)}
          />
        </label>
      </div>
      <p className="room-dimensions-form__preview">New capacity: {newCapacity}</p>
      <button className="button button--primary" type="submit" disabled={saving}>
        {saving ? "Saving..." : "Change dimensions"}
      </button>

      {error && (
        <p id={errorId} className="form-error form-error--global" role="alert">
          {error}
        </p>
      )}
      {details.length > 0 && (
        <ul className="form-error-list form-error--global">
          {details.map((detail, index) => (
            <li key={index}>
              {detail.field}: {detail.message}
            </li>
          ))}
        </ul>
      )}
      {result && (
        <section className="state-message" role="status">
          <p>
            Dimensions updated. New grid: {result.room.rows_count} x{" "}
            {result.room.chairs_per_row}, capacity {result.room.capacity}.
          </p>
          {hasChairChanges ? (
            <ul>
              {summaryLines.map(
                ([key, label]) =>
                  result.summary[key] > 0 && (
                    <li key={key}>
                      {label}: {result.summary[key]}.
                    </li>
                  ),
              )}
            </ul>
          ) : (
            <p>No chair changes.</p>
          )}
        </section>
      )}
    </form>
  );
}
