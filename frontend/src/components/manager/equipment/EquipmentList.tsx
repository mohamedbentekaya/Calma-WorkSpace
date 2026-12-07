import { useId, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Equipment } from "../../../types/equipment";

type Props = {
  equipment: Equipment[];
  onRename: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

function getErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong";
}

export default function EquipmentList({ equipment, onRename, onDelete }: Props) {
  const errorId = useId();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  function startRename(item: Equipment) {
    setActionError(null);
    setConfirmingDeleteId(null);
    setEditingId(item.id);
    setDraftName(item.name);
  }

  function cancelRename() {
    setEditingId(null);
    setDraftName("");
  }

  async function saveRename(item: Equipment) {
    const name = draftName.trim();
    if (!name || name === item.name || busyId) return;

    setActionError(null);
    setBusyId(item.id);
    try {
      await onRename(item.id, name);
      cancelRename();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  function handleRenameKeyDown(event: KeyboardEvent<HTMLInputElement>, item: Equipment) {
    if (event.key === "Enter") {
      event.preventDefault();
      void saveRename(item);
    } else if (event.key === "Escape") {
      cancelRename();
    }
  }

  async function confirmDelete(item: Equipment) {
    setActionError(null);
    setBusyId(item.id);
    try {
      await onDelete(item.id);
      setConfirmingDeleteId(null);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  if (equipment.length === 0) return <p className="empty-state">No equipment yet.</p>;

  return (
    <div className="equipment-list">
      {actionError && (
        <p id={errorId} className="form-error form-error--global" role="alert">
          {actionError}
        </p>
      )}
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((item) => {
              const isEditing = editingId === item.id;
              const isConfirmingDelete = confirmingDeleteId === item.id;
              const isBusy = busyId === item.id;
              const trimmedDraft = draftName.trim();

              return (
                <tr key={item.id}>
                  <td className="equipment-list__name" data-label="Name">
                    {isEditing ? (
                      <input
                        className="field-control equipment-list__edit-input"
                        aria-label={`Rename ${item.name}`}
                        aria-describedby={actionError ? errorId : undefined}
                        value={draftName}
                        onChange={(event) => setDraftName(event.target.value)}
                        onKeyDown={(event) => handleRenameKeyDown(event, item)}
                        autoFocus
                      />
                    ) : (
                      <>
                        <span>{item.name}</span>
                        {isConfirmingDelete && (
                          <p className="equipment-list__confirm">
                            Delete this equipment? It will also be removed from all rooms.
                          </p>
                        )}
                      </>
                    )}
                  </td>
                  <td className="equipment-list__actions-cell" data-label="Actions">
                    <div className="equipment-list__actions">
                      {isEditing ? (
                        <>
                          <button
                            className="button button--primary equipment-list__action"
                            type="button"
                            disabled={!trimmedDraft || trimmedDraft === item.name || isBusy}
                            onClick={() => void saveRename(item)}
                          >
                            {isBusy ? "Saving..." : "Save"}
                          </button>
                          <button
                            className="button button--secondary equipment-list__action"
                            type="button"
                            disabled={isBusy}
                            onClick={cancelRename}
                          >
                            Cancel
                          </button>
                        </>
                      ) : isConfirmingDelete ? (
                        <>
                          <button
                            className="button button--danger equipment-list__action"
                            type="button"
                            disabled={isBusy}
                            onClick={() => void confirmDelete(item)}
                          >
                            {isBusy ? "Deleting..." : "Confirm delete"}
                          </button>
                          <button
                            className="button button--secondary equipment-list__action"
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmingDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="button button--secondary equipment-list__action"
                            type="button"
                            disabled={busyId !== null}
                            onClick={() => startRename(item)}
                          >
                            Rename
                          </button>
                          <button
                            className="button button--danger equipment-list__action"
                            type="button"
                            disabled={busyId !== null}
                            onClick={() => {
                              setActionError(null);
                              setEditingId(null);
                              setConfirmingDeleteId(item.id);
                            }}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
