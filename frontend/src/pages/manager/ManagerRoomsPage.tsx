// PAGE = call one hook, place the components. No fetch here.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useRooms } from "../../hooks/manager/useRooms";
import RoomList from "../../components/manager/rooms/RoomList";
import RoomForm from "../../components/manager/rooms/RoomForm";
import PageHeader from "../../components/shared/PageHeader";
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
    <div className="page manager-rooms-page">
      <p className="page-nav">
        <Link className="back-link" to="/manager">Back to dashboard</Link>
      </p>
      <PageHeader title="Rooms" description="Create and manage study rooms." />
      <div className="manager-rooms-layout">
        <section className="manager-rooms-list">
          {loading && <p className="state-message state-message--loading">Loading...</p>}
          {error && <p className="form-error form-error--global">{error}</p>}
          {actionError && <p className="form-error form-error--global">{actionError}</p>}

          {!loading && !error && <RoomList rooms={rooms} onToggleActive={handleToggle} />}
        </section>
        <section className="auth-panel manager-rooms-form-panel">
          <RoomForm onSubmit={addRoom} />
        </section>
      </div>
    </div>
  );
}