import { Link } from "react-router-dom";
import type { MonitoringRoom } from "../../../types/monitoring-room";
import "./monitoring-rooms.css";

type Props = {
  rooms: MonitoringRoom[];
};

export default function MonitoringRoomList({ rooms }: Props) {
  if (rooms.length === 0) {
    return <p className="empty-state">No active rooms.</p>;
  }

  return (
    <ul className="monitoring-rooms__list">
      {rooms.map((room) => (
        <li key={room.id} className="monitoring-rooms__item">
          <div className="monitoring-rooms__item-heading">
            <h2>
              <Link
                className="monitoring-rooms__name-link"
                to={`/monitoring/rooms/${room.id}`}
              >
                {room.name}
              </Link>
            </h2>
            <Link
              className="button button--secondary monitoring-rooms__view-link"
              to={`/monitoring/rooms/${room.id}`}
            >
              View map
            </Link>
          </div>
          <p className="monitoring-rooms__meta">
            <span>{room.room_type}</span>
            <span>
              {room.occupied_now} of {room.active_chairs} chairs in use now
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
