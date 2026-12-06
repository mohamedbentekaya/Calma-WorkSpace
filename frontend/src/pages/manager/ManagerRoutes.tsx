import { Routes, Route } from "react-router-dom";
import ManagerDashboardPage from "./ManagerDashboardPage";
import ManagerRoomsPage from "./ManagerRoomsPage";

export default function ManagerRoutes() {
  return (
    <Routes>
      <Route index element={<ManagerDashboardPage />} />
      <Route path="rooms" element={<ManagerRoomsPage />} />
      {/* Lane Staff adds manager pages here */}
    </Routes>
  );
}