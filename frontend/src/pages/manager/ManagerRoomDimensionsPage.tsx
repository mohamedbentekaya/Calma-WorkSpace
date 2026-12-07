import { Link, useParams } from "react-router-dom";
import RoomDimensionsForm from "../../components/manager/rooms/RoomDimensionsForm";
import PageHeader from "../../components/shared/PageHeader";
import { useRoomDimensions } from "../../hooks/manager/useRoomDimensions";

export default function ManagerRoomDimensionsPage() {
  const { id } = useParams();
  const { room, loading, error, saveDimensions } = useRoomDimensions(id ?? "");

  return (
    <div className="page manager-room-dimensions-page">
      <p className="page-nav">
        <Link className="back-link" to="/manager/rooms">
          Back to rooms
        </Link>
      </p>
      <PageHeader
        title="Room dimensions"
        description={room ? `Change the dimensions for ${room.name}.` : undefined}
      />
      {loading && (
        <p className="state-message state-message--loading">Loading...</p>
      )}
      {!loading && error && (
        <p className="form-error form-error--global" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && room && (
        <RoomDimensionsForm room={room} onSave={saveDimensions} />
      )}
    </div>
  );
}
