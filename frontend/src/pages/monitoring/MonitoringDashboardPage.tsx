import { Link } from "react-router-dom";
import { LuArrowLeft, LuRefreshCw } from "react-icons/lu";
import MonitoringRoomList from "../../components/monitoring/rooms/MonitoringRoomList";
import PageHeader from "../../components/shared/PageHeader";
import { useMonitoringRooms } from "../../hooks/monitoring/useMonitoringRooms";

export default function MonitoringDashboardPage() {
  const { rooms, loading, error, reload } = useMonitoringRooms();

  return (
    <div className="page dashboard-page">
      <PageHeader
        title="Monitoring Dashboard"
        description="See how many chairs are in use in each room."
        action={
          <button
            className="button button--secondary"
            type="button"
            onClick={reload}
            disabled={loading}
          >
            <LuRefreshCw className="ui-icon" aria-hidden="true" focusable="false" />
            Refresh
          </button>
        }
      />
      {loading && <p className="state-message state-message--loading">Loading...</p>}
      {error && <p className="form-error form-error--global">{error}</p>}
      {!loading && !error && <MonitoringRoomList rooms={rooms} />}
      <p className="page-nav">
        <Link className="back-link" to="/">
          <LuArrowLeft className="ui-icon" aria-hidden="true" focusable="false" />
          Back to home
        </Link>
      </p>
    </div>
  );
}