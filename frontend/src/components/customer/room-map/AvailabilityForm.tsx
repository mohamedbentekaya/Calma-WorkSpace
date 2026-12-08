import { useId } from "react";
import type { CustomerRoomDurationOption } from "../../../types/customer-room";
import type { RoomAvailabilityQuery } from "../../../types/customer-availability";
import "./room-map.css";

type Props = {
  durationOptions: CustomerRoomDurationOption[];
  value: RoomAvailabilityQuery;
  onChange: (value: RoomAvailabilityQuery) => void;
};

export default function AvailabilityForm({ durationOptions, value, onChange }: Props) {
  const idPrefix = useId();
  const dateId = `${idPrefix}-date`;
  const hourId = `${idPrefix}-hour`;
  const durationId = `${idPrefix}-duration`;

  return (
    <div className="room-map__fields">
      <label className="form-field" htmlFor={dateId}>
        <span>Date</span>
        <input
          id={dateId}
          className="field-control"
          type="date"
          value={value.date}
          onChange={(event) => onChange({ ...value, date: event.target.value })}
        />
      </label>
      <label className="form-field" htmlFor={hourId}>
        <span>Start hour</span>
        <select
          id={hourId}
          className="field-control"
          value={String(value.hour)}
          onChange={(event) => onChange({ ...value, hour: Number(event.target.value) })}
        >
          {Array.from({ length: 24 }, (_, hour) => (
            <option key={hour} value={hour}>
              {String(hour).padStart(2, "0")}:00
            </option>
          ))}
        </select>
      </label>
      <label className="form-field" htmlFor={durationId}>
        <span>Duration</span>
        <select
          id={durationId}
          className="field-control"
          value={value.durationOptionId}
          onChange={(event) =>
            onChange({ ...value, durationOptionId: event.target.value })
          }
        >
          {durationOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.duration_minutes} min - {Number(option.price_per_chair).toFixed(3)} TND per chair
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
