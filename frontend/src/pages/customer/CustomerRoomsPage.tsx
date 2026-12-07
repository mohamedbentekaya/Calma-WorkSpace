import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import CustomerRoomList from "../../components/customer/rooms/CustomerRoomList";
import PageHeader from "../../components/shared/PageHeader";
import { useCustomerRooms } from "../../hooks/customer/useCustomerRooms";

export default function CustomerRoomsPage() {
  const { rooms, loading, error } = useCustomerRooms();

  return (
    <div className="page customer-rooms-page">
      <p className="page-nav">
        <Link className="back-link" to="/customer">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to dashboard
        </Link>
      </p>
      <PageHeader title="Rooms" description="Choose a room to see its equipment and prices." />
      {loading && <p className="state-message state-message--loading">Loading...</p>}
      {error && <p className="form-error form-error--global">{error}</p>}
      {!loading && !error && <CustomerRoomList rooms={rooms} />}
    </div>
  );
}
