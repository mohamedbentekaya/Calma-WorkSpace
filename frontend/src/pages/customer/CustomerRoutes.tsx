import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import CustomerDashboardPage from "./CustomerDashboardPage";
import CustomerRoomDetailPage from "./CustomerRoomDetailPage";
import CustomerRoomsPage from "./CustomerRoomsPage";

export default function CustomerRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="customer"><Outlet /></AppShell>}>
        <Route index element={<CustomerDashboardPage />} />
        <Route path="rooms" element={<CustomerRoomsPage />} />
        <Route path="rooms/:id" element={<CustomerRoomDetailPage />} />
      </Route>
      {/* Lane Customer adds customer pages here */}
    </Routes>
  );
}