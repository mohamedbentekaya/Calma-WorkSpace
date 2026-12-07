// PAGE = call one hook, place the components. No fetch here.
import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import DurationOptionForm from "../../components/payment/duration-options/DurationOptionForm";
import DurationOptionList from "../../components/payment/duration-options/DurationOptionList";
import PageHeader from "../../components/shared/PageHeader";
import { useDurationOptions } from "../../hooks/payment/useDurationOptions";

export default function PaymentDurationOptionsPage() {
  const {
    rooms,
    selectedRoomId,
    selectRoom,
    options,
    loading,
    error,
    reload,
    addOption,
    changePrice,
    changeStatus,
  } = useDurationOptions();

  return (
    <div className="page duration-options-page">
      <p className="page-nav">
        <Link className="back-link" to="/payment">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to dashboard
        </Link>
      </p>
      <PageHeader
        title="Duration options and prices"
        description="Set the duration and per-chair price for each active room."
      />

      {rooms.length > 0 && (
        <div className="duration-options-room-picker">
          <label className="form-field" htmlFor="duration-options-room">
            Room
            <select
              id="duration-options-room"
              className="field-control"
              value={selectedRoomId}
              onChange={(event) => selectRoom(event.target.value)}
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {rooms.length === 0 && !loading && !error && (
        <p className="empty-state">No active rooms available.</p>
      )}

      {rooms.length === 0 && loading && (
        <p className="state-message state-message--loading">Loading...</p>
      )}

      {rooms.length === 0 && error && (
        <div>
          <p className="form-error form-error--global" role="alert">
            {error}
          </p>
          <button
            className="button button--secondary"
            type="button"
            onClick={() => void reload()}
          >
            Try again
          </button>
        </div>
      )}

      {rooms.length > 0 && (
        <div className="duration-options-layout">
          <section className="duration-options-list-section" aria-label="Duration options">
            {loading && (
              <p className="state-message state-message--loading">Loading...</p>
            )}
            {error && (
              <div>
                <p className="form-error form-error--global" role="alert">
                  {error}
                </p>
                <button
                  className="button button--secondary"
                  type="button"
                  onClick={() => void reload()}
                >
                  Try again
                </button>
              </div>
            )}
            {!loading && !error && (
              <DurationOptionList
                options={options}
                onChangePrice={changePrice}
                onChangeStatus={changeStatus}
              />
            )}
          </section>
          <section className="auth-panel duration-option-form-panel">
            <DurationOptionForm onSubmit={addOption} />
          </section>
        </div>
      )}
    </div>
  );
}
