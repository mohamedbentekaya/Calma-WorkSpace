import { Link } from "react-router-dom";
import type { CustomerRoom } from "../../../types/customer-room";
import "./customer-rooms.css";

type Props = {
  rooms: CustomerRoom[];
};

export default function CustomerRoomList({ rooms }: Props) {
  if (rooms.length === 0) {
    return <p className="empty-state">No rooms available right now.</p>;
  }

  return (
    <ul className="customer-rooms__list">
      {rooms.map((room) => (
        <li key={room.id} className="customer-rooms__item">
          <div className="customer-rooms__item-heading">
            <h2>
              <Link className="customer-rooms__name-link" to={`/customer/rooms/${room.id}`}>
                {room.name}
              </Link>
            </h2>
            <Link
              className="button button--secondary customer-rooms__view-link"
              to={`/customer/rooms/${room.id}`}
            >
              View room
            </Link>
          </div>
          <p className="customer-rooms__meta">
            <span>{room.room_type}</span>
            <span>{room.capacity} chairs</span>
          </p>
          <p className="customer-rooms__equipment">
            Equipment: {room.equipment.length > 0
              ? room.equipment.map((item) => item.name).join(", ")
              : "No equipment listed"}
          </p>
        </li>
      ))}
    </ul>
  );
}
