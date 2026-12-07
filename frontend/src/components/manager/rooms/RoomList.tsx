import { Link } from "react-router-dom";
import type { Room } from "../../../types/room";

type Props = {
  rooms: Room[];
  onToggleActive: (room: Room) => void;
  onEdit: (room: Room) => void;
};

export default function RoomList({ rooms, onToggleActive, onEdit }: Props) {
  if (rooms.length === 0) return <p className="empty-state">No rooms yet.</p>;

  return (
    <div className="room-list">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Grid</th>
              <th>Capacity</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className={!room.is_active ? "is-inactive" : undefined}>
                <td className="room-list__name">{room.name}</td>
                <td data-label="Type">{room.room_type}</td>
                <td className="room-list__numeric" data-label="Grid">
                  {room.rows_count} x {room.chairs_per_row}
                </td>
                <td className="room-list__numeric" data-label="Capacity">{room.capacity}</td>
                <td className="room-list__status" data-label="Status">
                  <span className={`badge ${room.is_active ? "badge--active" : "badge--inactive"}`}>
                    {room.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button
                    className="button button--secondary room-list__action"
                    onClick={() => onToggleActive(room)}
                  >
                    {room.is_active ? "Deactivate" : "Activate"}
                  </button>
                  <Link
                    className="button button--secondary room-list__action"
                    to={`/manager/rooms/${room.id}/equipment`}
                    aria-label={`Manage equipment for ${room.name}`}
                  >
                    Equipment
                  </Link>
                  <Link
                    className="button button--secondary room-list__action"
                    to={`/manager/rooms/${room.id}/dimensions`}
                    aria-label={`Change dimensions for ${room.name}`}
                  >
                    Dimensions
                  </Link>
                  <button
                    type="button"
                    className="button button--secondary room-list__action"
                    onClick={() => onEdit(room)}
                    aria-label={`Edit ${room.name}`}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}