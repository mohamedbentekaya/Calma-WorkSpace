import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import CustomerDashboardPage from "./CustomerDashboardPage";
import CustomerReservationsPage from "./CustomerReservationsPage";
import CustomerRoomAvailabilityPage from "./CustomerRoomAvailabilityPage";
import CustomerRoomDetailPage from "./CustomerRoomDetailPage";
import CustomerRoomsPage from "./CustomerRoomsPage";

export default function CustomerRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="customer"><Outlet /></AppShell>}>
        <Route index element={<CustomerDashboardPage />} />
        <Route path="rooms" element={<CustomerRoomsPage />} />
        <Route path="reservations" element={<CustomerReservationsPage />} />
        <Route path="rooms/:id" element={<CustomerRoomDetailPage />} />
        <Route path="rooms/:id/availability" element={<CustomerRoomAvailabilityPage />} />
      </Route>
      {/* Lane Customer adds customer pages here */}
    </Routes>
  );
}