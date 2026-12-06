import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import MonitoringDashboardPage from "./MonitoringDashboardPage";

export default function MonitoringRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="monitoring"><Outlet /></AppShell>}>
        <Route index element={<MonitoringDashboardPage />} />
      </Route>
      {/* Lane Customer adds monitoring pages here */}
    </Routes>
  );
}