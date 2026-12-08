import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import MonitoringDashboardPage from "./MonitoringDashboardPage";
import MonitoringRoomMapPage from "./MonitoringRoomMapPage";

export default function MonitoringRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="monitoring"><Outlet /></AppShell>}>
        <Route index element={<MonitoringDashboardPage />} />
        <Route path="rooms/:id" element={<MonitoringRoomMapPage />} />
      </Route>
      {/* Lane Customer adds monitoring pages here */}
    </Routes>
  );
}