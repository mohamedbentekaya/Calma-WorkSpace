import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { ApiError } from "../../lib/http";
import AvailabilityForm from "../../components/customer/room-map/AvailabilityForm";
import RoomMap from "../../components/customer/room-map/RoomMap";
import ChairSelectionBar from "../../components/customer/reservations/ChairSelectionBar";
import ReservationConfirmation from "../../components/customer/reservations/ReservationConfirmation";
import ReservationForm from "../../components/customer/reservations/ReservationForm";
import PageHeader from "../../components/shared/PageHeader";
import { useCustomerAvailability } from "../../hooks/customer/useCustomerAvailability";
import { useCreateCustomerReservation } from "../../hooks/customer/useCreateCustomerReservation";
import { useCustomerRoom } from "../../hooks/customer/useCustomerRoom";
import type { RoomAvailabilityQuery } from "../../types/customer-availability";
import type {
  CreateCustomerReservationResponse,
  ReservationPurpose,
} from "../../types/customer-reservation";

const MAX_CHAIRS = 50;

function getTodayInTunis() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Tunis" }).format(new Date());
}

function getNextHourInTunis() {
  const currentHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Tunis",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date())
  );
  return Math.min(currentHour + 1, 23);
}

function formatTunisTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type ValidationDetail = { field: string; message: string };

function isValidationDetail(detail: unknown): detail is ValidationDetail {
  if (typeof detail !== "object" || detail === null) return false;
  return (
    "field" in detail &&
    typeof detail.field === "string" &&
    "message" in detail &&
    typeof detail.message === "string"
  );
}

function getValidationDetails(details: unknown): ValidationDetail[] {
  return Array.isArray(details) ? details.filter(isValidationDetail) : [];
}

export default function CustomerRoomAvailabilityPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { room, loading: roomLoading, error: roomError } = useCustomerRoom(id);
  const [value, setValue] = useState<RoomAvailabilityQuery>(() => ({
    date: getTodayInTunis(),
    hour: getNextHourInTunis(),
    durationOptionId: "",
  }));

  useEffect(() => {
    if (!room) return;
    setValue((current) => {
      if (room.duration_options.some((option) => option.id === current.durationOptionId)) {
        return current;
      }
      return {
        ...current,
        durationOptionId: room.duration_options[0]?.id ?? "",
      };
    });
  }, [room]);

  const selectedDuration = room?.duration_options.find(
    (option) => option.id === value.durationOptionId
  );
  const availabilityQuery = !roomLoading && selectedDuration ? value : null;
  const {
    availability,
    loading: availabilityLoading,
    error: availabilityError,
    reload,
  } = useCustomerAvailability(id, availabilityQuery);
  const { createReservation, saving } = useCreateCustomerReservation();
  const [selectedChairIds, setSelectedChairIds] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [createdReservation, setCreatedReservation] =
    useState<CreateCustomerReservationResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDetails, setSubmitDetails] = useState<ValidationDetail[]>([]);

  useEffect(() => {
    setSelectedChairIds([]);
    setShowForm(false);
    setCreatedReservation(null);
    setSubmitError(null);
    setSubmitDetails([]);
  }, [id, value.date, value.hour, value.durationOptionId]);

  useEffect(() => {
    if (!availability) return;
    const availableChairIds = new Set(
      availability.chairs
        .filter((chair) => chair.state === "available")
        .map((chair) => chair.id)
    );
    setSelectedChairIds((current) => {
      const remaining = current.filter((chairId) => availableChairIds.has(chairId));
      return remaining.length === current.length ? current : remaining;
    });
  }, [availability]);

  const selectedChairIdSet = new Set(selectedChairIds);
  const selectedChairs = (availability?.chairs ?? [])
    .filter(
      (chair) => chair.state === "available" && selectedChairIdSet.has(chair.id)
    )
    .sort((left, right) => left.chair_number - right.chair_number);

  function handleSelectChair(chairId: string) {
    setSelectedChairIds((current) => {
      if (current.includes(chairId)) {
        return current.filter((selectedId) => selectedId !== chairId);
      }
      if (current.length >= MAX_CHAIRS) return current;
      return [...current, chairId];
    });
    setShowForm(false);
    setSubmitError(null);
    setSubmitDetails([]);
  }

  function clearSelection() {
    setSelectedChairIds([]);
    setShowForm(false);
    setSubmitError(null);
    setSubmitDetails([]);
  }

  function handleCancelReservation() {
    setShowForm(false);
    setSubmitError(null);
    setSubmitDetails([]);
  }

  async function handleCreateReservation(purpose: ReservationPurpose) {
    if (selectedChairs.length === 0 || !selectedDuration) return;

    setSubmitError(null);
    setSubmitDetails([]);
    try {
      const reservation = await createReservation({
        room_id: id,
        duration_option_id: value.durationOptionId,
        purpose,
        date: value.date,
        hour: value.hour,
        chair_ids: selectedChairs.map((chair) => chair.id),
      });
      setCreatedReservation(reservation);
      setSelectedChairIds([]);
      setShowForm(false);
      reload();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitDetails(err instanceof ApiError ? getValidationDetails(err.details) : []);
      if (err instanceof ApiError && err.status === 409) {
        setSelectedChairIds([]);
        setShowForm(false);
        reload();
      }
    }
  }

  return (
    <div className="page customer-availability-page">
      <p className="page-nav">
        <Link className="back-link" to={`/customer/rooms/${id}`}>
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to room
        </Link>
      </p>
      <PageHeader
        title={room?.name ?? "Room availability"}
        description="Pick a day, a start hour and a duration to see which chairs are free."
      />

      {roomLoading && <p className="state-message state-message--loading">Loading...</p>}
      {roomError && <p className="form-error form-error--global">{roomError}</p>}
      {!roomLoading && !roomError && room && room.duration_options.length === 0 && (
        <p className="empty-state">
          No prices set for this room yet, so availability cannot be shown.
        </p>
      )}
      {!roomLoading && !roomError && room && room.duration_options.length > 0 && (
        <>
          <AvailabilityForm
            durationOptions={room.duration_options}
            value={value}
            onChange={setValue}
          />
          {availabilityLoading || !selectedDuration ? (
            <p className="state-message state-message--loading">Loading...</p>
          ) : availabilityError ? (
            <p className="form-error form-error--global">{availabilityError}</p>
          ) : availability ? (
            <>
              <RoomMap
                chairs={availability.chairs}
                rowsCount={room.rows_count}
                chairsPerRow={room.chairs_per_row}
                selectedChairIds={selectedChairIds}
                onSelectChair={
                  createdReservation || saving
                    ? undefined
                    : (chair) => handleSelectChair(chair.id)
                }
              />
              <p className="room-map__time-range">
                Selected time: {formatTunisTime(availability.start_time)} to{" "}
                {formatTunisTime(availability.end_time)}
              </p>
              {!createdReservation && (
                <ChairSelectionBar
                  chairNumbers={selectedChairs.map((chair) => chair.chair_number)}
                  maxChairs={MAX_CHAIRS}
                  onReserve={() => setShowForm(true)}
                  onClear={clearSelection}
                />
              )}
            </>
          ) : null}
          {showForm &&
            selectedChairs.length > 0 &&
            selectedDuration &&
            availability &&
            !createdReservation && (
            <ReservationForm
              key="customer-reservation-form"
              chairNumbers={selectedChairs.map((chair) => chair.chair_number)}
              roomName={room.name}
              startTime={availability.start_time}
              endTime={availability.end_time}
              durationMinutes={availability.duration_minutes}
              pricePerChair={selectedDuration.price_per_chair}
              saving={saving}
              error={submitError}
              details={submitDetails}
              onSubmit={handleCreateReservation}
              onCancel={handleCancelReservation}
            />
          )}
          {!showForm && submitError && !createdReservation && (
            <div className="customer-reservation__submit-error">
              <p className="form-error form-error--global" role="alert">
                {submitError}
              </p>
              {submitDetails.length > 0 && (
                <ul className="form-error-list">
                  {submitDetails.map((detail, index) => (
                    <li key={`${detail.field}-${index}`}>
                      {detail.field}: {detail.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {createdReservation && (
            <ReservationConfirmation
              reservation={createdReservation}
              roomName={room.name}
              onDone={() => setCreatedReservation(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
