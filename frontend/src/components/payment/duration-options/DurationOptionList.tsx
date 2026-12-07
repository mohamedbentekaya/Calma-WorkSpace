import { useId, useState } from "react";
import { ApiError } from "../../../lib/http";
import type { DurationOption } from "../../../types/duration-option";

type Props = {
  options: DurationOption[];
  onChangePrice: (id: string, pricePerChair: string) => Promise<void>;
  onChangeStatus: (id: string, isActive: boolean) => Promise<void>;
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

function formatPrice(price: string) {
  const [whole = "0", fraction = ""] = price.split(".");
  return `${whole}.${fraction.padEnd(3, "0").slice(0, 3)} TND`;
}

export default function DurationOptionList({
  options,
  onChangePrice,
  onChangeStatus,
}: Props) {
  const errorId = useId();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [details, setDetails] = useState<ValidationDetail[]>([]);

  function startEditing(option: DurationOption) {
    setActionError(null);
    setDetails([]);
    setEditingId(option.id);
    setDraftPrice(option.price_per_chair);
  }

  function cancelEditing() {
    setEditingId(null);
    setDraftPrice("");
  }

  function setActionFailure(err: unknown) {
    setActionError(err instanceof Error ? err.message : "Something went wrong");
    setDetails(err instanceof ApiError ? getValidationDetails(err.details) : []);
  }

  async function savePrice(option: DurationOption) {
    if (busyId || !draftPrice.trim()) return;

    setActionError(null);
    setDetails([]);
    setBusyId(option.id);
    try {
      await onChangePrice(option.id, draftPrice);
      cancelEditing();
    } catch (err) {
      setActionFailure(err);
    } finally {
      setBusyId(null);
    }
  }

  async function toggleStatus(option: DurationOption) {
    if (busyId) return;

    setActionError(null);
    setDetails([]);
    setBusyId(option.id);
    try {
      await onChangeStatus(option.id, !option.is_active);
    } catch (err) {
      setActionFailure(err);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="duration-option-list">
      {actionError && (
        <p id={errorId} className="form-error form-error--global" role="alert">
          {actionError}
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
      {options.length === 0 ? (
        <p className="empty-state">No duration options for this room yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Duration</th>
                <th scope="col">Price per chair (TND)</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {options.map((option) => {
                const isEditing = editingId === option.id;
                const isBusy = busyId === option.id;

                return (
                  <tr
                    key={option.id}
                    className={[
                      !option.is_active && "is-inactive",
                      isEditing && "duration-option-list__row--editing",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <td className="duration-option-list__duration" data-label="Duration">
                      {option.duration_minutes} minutes
                    </td>
                    <td
                      className="duration-option-list__price"
                      data-label="Price per chair (TND)"
                    >
                      {isEditing ? (
                        <div className="duration-option-list__edit-form">
                          <input
                            className="field-control duration-option-list__edit-input"
                            type="text"
                            inputMode="decimal"
                            aria-label={`Price per chair for ${option.duration_minutes} minutes`}
                            aria-describedby={actionError ? errorId : undefined}
                            required
                            value={draftPrice}
                            onChange={(event) => setDraftPrice(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                void savePrice(option);
                              }
                            }}
                            autoFocus
                          />
                        </div>
                      ) : (
                        formatPrice(option.price_per_chair)
                      )}
                    </td>
                    <td
                      className="duration-option-list__status-cell"
                      data-label="Status"
                    >
                      <span
                        className={`badge ${
                          option.is_active ? "badge--active" : "badge--inactive"
                        }`}
                      >
                        {option.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td
                      className="duration-option-list__actions-cell"
                      data-label="Actions"
                    >
                      {isEditing ? (
                        <div className="duration-option-list__actions">
                          <button
                            className="button button--primary duration-option-list__action"
                            type="button"
                            disabled={isBusy || !draftPrice.trim()}
                            onClick={() => void savePrice(option)}
                          >
                            {isBusy ? "Saving..." : "Save"}
                          </button>
                          <button
                            className="button button--secondary duration-option-list__action"
                            type="button"
                            disabled={isBusy}
                            onClick={cancelEditing}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="duration-option-list__actions">
                          <button
                            className="button button--secondary duration-option-list__action"
                            type="button"
                            disabled={busyId !== null}
                            onClick={() => startEditing(option)}
                          >
                            Edit price
                          </button>
                          <button
                            className="button button--secondary duration-option-list__action"
                            type="button"
                            disabled={busyId !== null}
                            onClick={() => void toggleStatus(option)}
                          >
                            {option.is_active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="dashboard-note">Price changes affect new reservations only.</p>
    </div>
  );
}
