import { LuCheck, LuClock, LuX } from "react-icons/lu";
import "./room-map.css";

export default function RoomMapLegend() {
  return (
    <div className="room-map__legend">
      <div className="chair-legend" role="list" aria-label="Chair state legend">
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--available" aria-hidden="true" />
          <LuCheck className="ui-icon" aria-hidden="true" focusable="false" />
          Available
        </span>
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--reserved" aria-hidden="true" />
          <LuX className="ui-icon" aria-hidden="true" focusable="false" />
          Reserved
        </span>
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--running" aria-hidden="true" />
          <LuClock className="ui-icon" aria-hidden="true" focusable="false" />
          Running now
        </span>
      </div>
      <p className="room-map__legend-note">
        Running now means someone is using the chair at this moment.
      </p>
    </div>
  );
}
