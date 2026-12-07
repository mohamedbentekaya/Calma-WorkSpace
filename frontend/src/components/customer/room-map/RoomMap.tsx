import { LuArmchair } from "react-icons/lu";
import type { AvailabilityChair, ChairState } from "../../../types/customer-availability";
import RoomMapLegend from "./RoomMapLegend";
import "./room-map.css";

type Props = {
  chairs: AvailabilityChair[];
  rowsCount: number;
  chairsPerRow: number;
};

const stateLabels: Record<ChairState, string> = {
  available: "empty",
  reserved: "Reserved",
  running: "in use",
};

export default function RoomMap({ chairs, rowsCount, chairsPerRow }: Props) {
  return (
    <section className="room-map__panel" aria-label="Room map">
      <h2 className="room-map__title">Example of the customer room map</h2>
      <RoomMapLegend />
      <div className="room-map__scroll">
        <div
          className="room-map__grid"
          style={{
            gridTemplateColumns: `repeat(${chairsPerRow}, minmax(3.5rem, 1fr))`,
            gridTemplateRows: `repeat(${rowsCount}, minmax(3.5rem, auto))`,
          }}
        >
          {chairs.map((chair) => (
            <div
              key={chair.id}
              className={`room-map__chair room-map__chair--${chair.state}`}
              style={{
                gridRow: chair.row_number,
                gridColumn: chair.column_number,
              }}
              role="img"
              aria-label={`Chair ${chair.chair_number}, ${stateLabels[chair.state]}`}
            >
              <LuArmchair
                className="ui-icon"
                aria-hidden="true"
                focusable="false"
              />
              <span className="room-map__chair-number">{chair.chair_number}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="room-map__note">
        Illustrative layout only. Actual chair positions and number of chairs are configured by the
        manager.
      </p>
    </section>
  );
}
