import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Equipment } from "../../../types/equipment";

type Props = {
  allEquipment: Equipment[];
  linkedIds: string[];
  onSave: (ids: string[]) => Promise<void>;
};

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export default function RoomEquipmentForm({ allEquipment, linkedIds, onSave }: Props) {
  const [selectedIds, setSelectedIds] = useState(linkedIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSelectedIds(linkedIds);
  }, [linkedIds]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    void onSave(selectedIds)
      .then(() => setSaved(true))
      .catch((err: unknown) => setError(getErrorMessage(err)))
      .finally(() => setSaving(false));
  }

  function handleChange(id: string, checked: boolean) {
    setError(null);
    setSaved(false);
    setSelectedIds((currentIds) =>
      checked
        ? currentIds.includes(id)
          ? currentIds
          : [...currentIds, id]
        : currentIds.filter((currentId) => currentId !== id),
    );
  }

  if (allEquipment.length === 0) {
    return (
      <p className="empty-state">
        No equipment yet. <Link to="/manager/equipment">Add equipment first.</Link>
      </p>
    );
  }

  return (
    <form className="room-equipment-form" onSubmit={handleSubmit}>
      <fieldset className="room-equipment-form__fieldset" disabled={saving}>
        <legend>Available equipment</legend>
        <div className="room-equipment-options">
          {allEquipment.map((item) => (
            <label className="room-equipment-option" key={item.id}>
              <input
                type="checkbox"
                checked={selectedIds.includes(item.id)}
                onChange={(event) => handleChange(item.id, event.target.checked)}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button className="button button--primary" type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save equipment"}
      </button>
      {error && (
        <p className="form-error form-error--global" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="state-message" role="status">
          Equipment saved.
        </p>
      )}
    </form>
  );
}
