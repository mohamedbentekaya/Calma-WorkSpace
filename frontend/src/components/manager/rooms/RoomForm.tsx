import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../../../lib/http";
import type { CreateRoomInput, Room, UpdateRoomInput } from "../../../types/room";

type Props = {
  onSubmit: (input: CreateRoomInput) => Promise<void>;
  room?: Room | null;
  onUpdate?: (id: string, input: UpdateRoomInput) => Promise<void>;
  onCancel?: () => void;
};

export default function RoomForm({ onSubmit, room, onUpdate, onCancel }: Props) {
  const idPrefix = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const nameId = `${idPrefix}-name`;
  const roomTypeId = `${idPrefix}-type`;
  const descriptionId = `${idPrefix}-description`;
  const rowsId = `${idPrefix}-rows`;
  const chairsPerRowId = `${idPrefix}-chairs-per-row`;
  const errorId = `${idPrefix}-error`;
  const [name, setName] = useState(room?.name ?? "");
  const [roomType, setRoomType] = useState(room?.room_type ?? "");
  const [description, setDescription] = useState(room?.description ?? "");
  const [rows, setRows] = useState("2");
  const [chairsPerRow, setChairsPerRow] = useState("3");
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<{ field: string; message: string }[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!room) return;
    formRef.current?.scrollIntoView({ block: "nearest" });
    nameInputRef.current?.focus();
  }, [room]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setDetails([]);
    setSaving(true);
    try {
      if (room) {
        if (!onUpdate) throw new Error("Room update is not available");
        await onUpdate(room.id, { name, room_type: roomType, description });
        onCancel?.();
      } else {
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
      }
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
    <form ref={formRef} className="room-form" onSubmit={handleSubmit}>
      <h3>{room ? "Edit room" : "New room"}</h3>
      <div className="form-field">
        <label htmlFor={nameId}>Name</label>
        <input ref={nameInputRef} id={nameId} className="field-control" aria-describedby={error ? errorId : undefined} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="form-field">
        <label htmlFor={roomTypeId}>Type (study, meeting...)</label>
        <input id={roomTypeId} className="field-control" aria-describedby={error ? errorId : undefined} value={roomType} onChange={(e) => setRoomType(e.target.value)} />
      </div>
      <div className="form-field">
        <label htmlFor={descriptionId}>Description (optional)</label>
        <input id={descriptionId} className="field-control" aria-describedby={error ? errorId : undefined} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      {room ? (
        <p className="dashboard-note">To change rows and chairs, use Dimensions.</p>
      ) : (
        <div className="field-row">
          <label className="form-field" htmlFor={rowsId}>
            Rows <input id={rowsId} className="field-control" aria-describedby={error ? errorId : undefined} type="number" min={1} max={20} value={rows} onChange={(e) => setRows(e.target.value)} />
          </label>{" "}
          <label className="form-field" htmlFor={chairsPerRowId}>
            Chairs per row{" "}
            <input id={chairsPerRowId} className="field-control" aria-describedby={error ? errorId : undefined} type="number" min={1} max={20} value={chairsPerRow} onChange={(e) => setChairsPerRow(e.target.value)} />
          </label>
        </div>
      )}
      {room && (
        <button className="button button--secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
      <button className="button button--primary" type="submit" disabled={saving}>
        {room ? (saving ? "Saving..." : "Save changes") : (saving ? "Saving..." : "Create room")}
      </button>

      {error && <p id={errorId} className="form-error form-error--global">{error}</p>}
      {details.length > 0 && (
        <ul className="form-error-list form-error--global">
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