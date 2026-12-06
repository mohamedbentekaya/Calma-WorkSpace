import type { Room } from "../../../types/room";

type Props = {
  rooms: Room[];
  onToggleActive: (room: Room) => void;
};

export default function RoomList({ rooms, onToggleActive }: Props) {
  if (rooms.length === 0) return <p className="empty-state">No rooms yet.</p>;

  return (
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
            <tr key={room.id}>
              <td>{room.name}</td>
              <td>{room.room_type}</td>
              <td>
                {room.rows_count} x {room.chairs_per_row}
              </td>
              <td>{room.capacity}</td>
              <td className="room-state">{room.is_active ? "Active" : "Inactive"}</td>
              <td>
                <button className={`button ${room.is_active ? "button--danger" : "button--secondary"}`} onClick={() => onToggleActive(room)}>
                  {room.is_active ? "Deactivate" : "Activate"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}