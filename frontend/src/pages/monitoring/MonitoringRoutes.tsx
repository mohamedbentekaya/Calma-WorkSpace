import { Routes, Route } from "react-router-dom";
import MonitoringDashboardPage from "./MonitoringDashboardPage";

export default function MonitoringRoutes() {
  return (
    <Routes>
      <Route index element={<MonitoringDashboardPage />} />
      {/* Lane Customer adds monitoring pages here */}
    </Routes>
  );
}