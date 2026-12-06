import { useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../../../lib/http";
import type { CreateRoomInput } from "../../../types/room";

type Props = {
  onSubmit: (input: CreateRoomInput) => Promise<void>;
};

export default function RoomForm({ onSubmit }: Props) {
  const [name, setName] = useState("");
  const [roomType, setRoomType] = useState("");
  const [description, setDescription] = useState("");
  const [rows, setRows] = useState("2");
  const [chairsPerRow, setChairsPerRow] = useState("3");
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<{ field: string; message: string }[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setDetails([]);
    setSaving(true);
    try {
      await onSubmit({
        name,
        room_type: roomType,
        description: description || undefined,
        rows_count: Number(rows),
        chairs_per_row: Number(chairsPerRow),
      });
      setName("");
      setRoomType("");
      setDescription("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      if (err instanceof ApiError && Array.isArray(err.details)) {
        setDetails(err.details as { field: string; message: string }[]);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>New room</h3>
      <div>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <input placeholder="Type (study, meeting...)" value={roomType} onChange={(e) => setRoomType(e.target.value)} />
      </div>
      <div>
        <input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label>
          Rows <input type="number" min={1} max={20} value={rows} onChange={(e) => setRows(e.target.value)} />
        </label>{" "}
        <label>
          Chairs per row{" "}
          <input type="number" min={1} max={20} value={chairsPerRow} onChange={(e) => setChairsPerRow(e.target.value)} />
        </label>
      </div>
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Create room"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {details.length > 0 && (
        <ul style={{ color: "red" }}>
          {details.map((d, i) => (
            <li key={i}>
              {d.field}: {d.message}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}