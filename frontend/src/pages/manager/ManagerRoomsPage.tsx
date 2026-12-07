// PAGE = call one hook, place the components. No fetch here.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useRooms } from "../../hooks/manager/useRooms";
import RoomList from "../../components/manager/rooms/RoomList";
import RoomForm from "../../components/manager/rooms/RoomForm";
import PageHeader from "../../components/shared/PageHeader";
import type { Room } from "../../types/room";

export default function ManagerRoomsPage() {
  const { rooms, loading, error, addRoom, editRoom, changeStatus } = useRooms();
  const [actionError, setActionError] = useState<string | null>(null);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (editingRoom && !rooms.some((room) => room.id === editingRoom.id)) {
      setEditingRoom(null);
    }
  }, [editingRoom, rooms]);

  async function handleToggle(room: Room) {
    setActionError(null);
    setNotice(null);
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

          {notice && <p className="state-message" role="status">{notice}</p>}
          {!loading && !error && (
            <RoomList
              rooms={rooms}
              onToggleActive={handleToggle}
              onEdit={(room) => {
                setNotice(null);
                setEditingRoom(room);
              }}
            />
          )}
        </section>
        <section
          className="auth-panel manager-rooms-form-panel"
          onFocusCapture={() => {
            if (!editingRoom) setNotice(null);
          }}
        >
          <RoomForm
            key={editingRoom?.id ?? "new"}
            onSubmit={addRoom}
            room={editingRoom}
            onUpdate={async (id, input) => {
              await editRoom(id, input);
              setNotice("Room updated.");
            }}
            onCancel={() => setEditingRoom(null)}
          />
        </section>
      </div>
    </div>
  );
}