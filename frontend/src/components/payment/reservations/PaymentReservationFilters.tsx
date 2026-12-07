import { useEffect, useId, useState } from "react";
import type { FormEvent } from "react";
import type { PaymentReservationFilters as Filters } from "../../../types/payment-reservation";

type Props = {
  appliedFilters: Filters;
  onSearch: (filters: Filters) => Promise<void>;
  onClear: () => Promise<void>;
};

export default function PaymentReservationFilters({
  appliedFilters,
  onSearch,
  onClear,
}: Props) {
  const idPrefix = useId();
  const nameId = `${idPrefix}-customer-name`;
  const dateId = `${idPrefix}-date`;
  const [customerName, setCustomerName] = useState(
    appliedFilters.customer_name,
  );
  const [date, setDate] = useState(appliedFilters.date);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCustomerName(appliedFilters.customer_name);
    setDate(appliedFilters.date);
  }, [appliedFilters]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      await onSearch({ customer_name: customerName, date });
    } finally {
      setBusy(false);
    }
  }

  async function handleClear() {
    setCustomerName("");
    setDate("");
    setBusy(true);
    try {
      await onClear();
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="payment-reservation-filters" onSubmit={handleSubmit}>
      <label className="form-field" htmlFor={nameId}>
        Customer name
        <input
          id={nameId}
          className="field-control"
          type="text"
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          placeholder="Search by name"
        />
      </label>
      <label className="form-field" htmlFor={dateId}>
        Date
        <input
          id={dateId}
          className="field-control"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </label>
      <div className="payment-reservation-filters__actions">
        <button
          className="button button--primary"
          type="submit"
          disabled={busy}
        >
          {busy ? "Searching..." : "Search"}
        </button>
        <button
          className="button button--secondary"
          type="button"
          disabled={busy}
          onClick={() => void handleClear()}
        >
          Clear
        </button>
      </div>
    </form>
  );
}
