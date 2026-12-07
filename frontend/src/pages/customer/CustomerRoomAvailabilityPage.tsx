import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import { ApiError } from "../../lib/http";
import AvailabilityForm from "../../components/customer/room-map/AvailabilityForm";
import RoomMap from "../../components/customer/room-map/RoomMap";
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
  const [selectedChairId, setSelectedChairId] = useState<string | null>(null);
  const [createdReservation, setCreatedReservation] =
    useState<CreateCustomerReservationResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitDetails, setSubmitDetails] = useState<ValidationDetail[]>([]);

  useEffect(() => {
    setSelectedChairId(null);
    setCreatedReservation(null);
    setSubmitError(null);
    setSubmitDetails([]);
  }, [id, value.date, value.hour, value.durationOptionId]);

  useEffect(() => {
    if (!selectedChairId || !availability) return;
    const chair = availability.chairs.find((item) => item.id === selectedChairId);
    if (!chair || chair.state !== "available") setSelectedChairId(null);
  }, [availability, selectedChairId]);

  const selectedChair = availability?.chairs.find(
    (chair) => chair.id === selectedChairId && chair.state === "available"
  );

  function handleSelectChair(chairId: string) {
    setSelectedChairId((current) => (current === chairId ? null : chairId));
    setSubmitError(null);
    setSubmitDetails([]);
  }

  function handleCancelReservation() {
    setSelectedChairId(null);
    setSubmitError(null);
    setSubmitDetails([]);
  }

  async function handleCreateReservation(purpose: ReservationPurpose) {
    if (!selectedChairId || !selectedDuration) return;

    setSubmitError(null);
    setSubmitDetails([]);
    try {
      const reservation = await createReservation({
        room_id: id,
        duration_option_id: value.durationOptionId,
        purpose,
        date: value.date,
        hour: value.hour,
        chair_ids: [selectedChairId],
      });
      setCreatedReservation(reservation);
      setSelectedChairId(null);
      reload();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitDetails(err instanceof ApiError ? getValidationDetails(err.details) : []);
      if (err instanceof ApiError && err.status === 409) {
        setSelectedChairId(null);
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
                selectedChairId={selectedChairId}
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
            </>
          ) : null}
          {selectedChair && selectedDuration && availability && !createdReservation && (
            <ReservationForm
              key={selectedChair.id}
              chairNumber={selectedChair.chair_number}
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
          {!selectedChair && submitError && !createdReservation && (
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
