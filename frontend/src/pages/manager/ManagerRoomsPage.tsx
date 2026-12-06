// PAGE = call one hook, place the components. No fetch here.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useRooms } from "../../hooks/manager/useRooms";
import RoomList from "../../components/manager/rooms/RoomList";
import RoomForm from "../../components/manager/rooms/RoomForm";
import type { Room } from "../../types/room";

export default function ManagerRoomsPage() {
  const { rooms, loading, error, addRoom, changeStatus } = useRooms();
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleToggle(room: Room) {
    setActionError(null);
    try {
      await changeStatus(room.id, !room.is_active);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div>
      <p>
        <Link to="/manager">Back to dashboard</Link>
      </p>
      <h2>Rooms</h2>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
      {actionError && <p style={{ color: "red" }}>{actionError}</p>}

      {!loading && !error && <RoomList rooms={rooms} onToggleActive={handleToggle} />}

      <RoomForm onSubmit={addRoom} />
    </div>
  );
}