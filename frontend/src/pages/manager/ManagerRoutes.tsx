import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import ManagerDashboardPage from "./ManagerDashboardPage";
import ManagerEquipmentPage from "./ManagerEquipmentPage";
import ManagerRoomEquipmentPage from "./ManagerRoomEquipmentPage";
import ManagerRoomsPage from "./ManagerRoomsPage";

export default function ManagerRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="manager"><Outlet /></AppShell>}>
        <Route index element={<ManagerDashboardPage />} />
        <Route path="rooms" element={<ManagerRoomsPage />} />
        <Route path="rooms/:id/equipment" element={<ManagerRoomEquipmentPage />} />
        <Route path="equipment" element={<ManagerEquipmentPage />} />
      </Route>
      {/* Lane Staff adds manager pages here */}
    </Routes>
  );
}