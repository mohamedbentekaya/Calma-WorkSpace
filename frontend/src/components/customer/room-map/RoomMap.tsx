import { LuArmchair } from "react-icons/lu";
import type { AvailabilityChair, ChairState } from "../../../types/customer-availability";
import RoomMapLegend from "./RoomMapLegend";
import "./room-map.css";

type Props = {
  chairs: AvailabilityChair[];
  rowsCount: number;
  chairsPerRow: number;
  selectedChairIds?: string[];
  onSelectChair?: (chair: AvailabilityChair) => void;
};

const stateLabels: Record<ChairState, string> = {
  available: "Empty",
  reserved: "Reserved",
  running: "In use",
};

export default function RoomMap({
  chairs,
  rowsCount,
  chairsPerRow,
  selectedChairIds = [],
  onSelectChair,
}: Props) {
  const counts = chairs.reduce(
    (total, chair) => {
      total[chair.state] += 1;
      return total;
    },
    { available: 0, reserved: 0, running: 0 }
  );

  return (
    <section className="room-map__panel" aria-label="Room map">
      <h2 className="room-map__title">Room map</h2>
      <p className="room-map__counts">
        {counts.available} empty, {counts.reserved} reserved, {counts.running} in use
      </p>
      <RoomMapLegend />
      <div className="room-map__scroll">
        <div
          className="room-map__grid"
          style={{
            gridTemplateColumns: `repeat(${chairsPerRow}, minmax(3.5rem, 1fr))`,
            gridTemplateRows: `repeat(${rowsCount}, minmax(3.5rem, auto))`,
          }}
        >
          {chairs.map((chair) => {
            const selected =
              chair.state === "available" && selectedChairIds.includes(chair.id);
            const selectable = chair.state === "available" && onSelectChair !== undefined;
            const className = [
              "room-map__chair",
              `room-map__chair--${chair.state}`,
              selectable && "room-map__chair-button",
              selected && "room-map__chair--selected",
            ]
              .filter(Boolean)
              .join(" ");
            const style = {
              gridRow: chair.row_number,
              gridColumn: chair.column_number,
            };
            const stateLabel = stateLabels[chair.state];
            const chairContents = (
              <>
                <LuArmchair className="ui-icon" aria-hidden="true" focusable="false" />
                <span className="room-map__chair-number">{chair.chair_number}</span>
              </>
            );

            if (selectable) {
              return (
                <button
                  key={chair.id}
                  type="button"
                  className={className}
                  style={style}
                  aria-pressed={selected}
                  aria-label={
                    selected
                      ? `Chair ${chair.chair_number}, empty, selected`
                      : `Chair ${chair.chair_number}, empty, select`
                  }
                  onClick={() => onSelectChair(chair)}
                >
                  {chairContents}
                </button>
              );
            }

            return (
              <div
                key={chair.id}
                className={className}
                style={style}
                role="img"
                aria-label={`Chair ${chair.chair_number}, ${stateLabel.toLowerCase()}`}
              >
                {chairContents}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
