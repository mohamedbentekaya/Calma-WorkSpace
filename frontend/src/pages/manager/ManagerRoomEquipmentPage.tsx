import { Link, useParams } from "react-router-dom";
import RoomEquipmentForm from "../../components/manager/equipment/RoomEquipmentForm";
import PageHeader from "../../components/shared/PageHeader";
import { useRoomEquipment } from "../../hooks/manager/useRoomEquipment";

export default function ManagerRoomEquipmentPage() {
  const { id } = useParams();
  const { room, allEquipment, linkedIds, loading, error, saveEquipment } =
    useRoomEquipment(id ?? "");

  return (
    <div className="page manager-room-equipment-page">
      <p className="page-nav">
        <Link className="back-link" to="/manager/rooms">
          Back to rooms
        </Link>
      </p>
      <PageHeader
        title="Room equipment"
        description={room ? `Manage equipment for ${room.name}.` : undefined}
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
        <RoomEquipmentForm
          allEquipment={allEquipment}
          linkedIds={linkedIds}
          onSave={saveEquipment}
        />
      )}
    </div>
  );
}
