import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LuArrowLeft, LuRefreshCw } from "react-icons/lu";
import AvailabilityForm from "../../components/customer/room-map/AvailabilityForm";
import RoomMap from "../../components/customer/room-map/RoomMap";
import PageHeader from "../../components/shared/PageHeader";
import { useMonitoringAvailability } from "../../hooks/monitoring/useMonitoringAvailability";
import { useMonitoringRoom } from "../../hooks/monitoring/useMonitoringRoom";
import type { RoomAvailabilityQuery } from "../../types/customer-availability";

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

export default function MonitoringRoomMapPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { room, loading: roomLoading, error: roomError } = useMonitoringRoom(id);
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
  } = useMonitoringAvailability(id, availabilityQuery);

  return (
    <div className="page monitoring-room-page">
      <p className="page-nav">
        <Link className="back-link" to="/monitoring">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to dashboard
        </Link>
      </p>
      <PageHeader
        title={room?.name ?? "Room availability"}
        description="Read-only view of chair availability."
        action={
          <button
            className="button button--secondary"
            type="button"
            onClick={reload}
            disabled={!selectedDuration}
          >
            <LuRefreshCw className="ui-icon" aria-hidden="true" focusable="false" />
            Refresh
          </button>
        }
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
              />
              <p className="room-map__time-range">
                Selected time: {formatTunisTime(availability.start_time)} to{" "}
                {formatTunisTime(availability.end_time)}
              </p>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
