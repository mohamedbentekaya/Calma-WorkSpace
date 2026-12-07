import "./room-map.css";

export default function RoomMapLegend() {
  return (
    <div className="room-map__legend">
      <div className="chair-legend" role="list" aria-label="Chair state legend">
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--available" aria-hidden="true" />
          Empty
        </span>
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--reserved" aria-hidden="true" />
          Reserved
        </span>
        <span className="chair-legend__item" role="listitem">
          <span className="chair-legend__swatch chair-legend__swatch--running" aria-hidden="true" />
          In use
        </span>
      </div>
    </div>
  );
}
