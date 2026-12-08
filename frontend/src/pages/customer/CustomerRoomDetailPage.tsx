import { Link, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import CustomerRoomDetails from "../../components/customer/rooms/CustomerRoomDetails";
import PageHeader from "../../components/shared/PageHeader";
import { useCustomerRoom } from "../../hooks/customer/useCustomerRoom";

export default function CustomerRoomDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { room, loading, error } = useCustomerRoom(id);

  return (
    <div className="page customer-rooms-page">
      <p className="page-nav">
        <Link className="back-link" to="/customer/rooms">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to rooms
        </Link>
      </p>
      <PageHeader title={room?.name ?? "Room details"} />
      <Link className="button button--primary" to={`/customer/rooms/${id}/availability`}>
        Check availability
      </Link>
      {loading && <p className="state-message state-message--loading">Loading...</p>}
      {error && <p className="form-error form-error--global">{error}</p>}
      {!loading && !error && room && <CustomerRoomDetails room={room} />}
    </div>
  );
}
