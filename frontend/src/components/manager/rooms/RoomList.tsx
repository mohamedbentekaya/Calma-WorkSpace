import type { Room } from "../../../types/room";

type Props = {
  rooms: Room[];
  onToggleActive: (room: Room) => void;
};

export default function RoomList({ rooms, onToggleActive }: Props) {
  if (rooms.length === 0) return <p>No rooms yet.</p>;

  return (
    <table border={1} cellPadding={6}>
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
            <td>{room.is_active ? "Active" : "Inactive"}</td>
            <td>
              <button onClick={() => onToggleActive(room)}>
                {room.is_active ? "Deactivate" : "Activate"}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}