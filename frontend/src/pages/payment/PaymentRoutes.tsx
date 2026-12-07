import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import PaymentDashboardPage from "./PaymentDashboardPage";
import PaymentDurationOptionsPage from "./PaymentDurationOptionsPage";
import PaymentReservationsPage from "./PaymentReservationsPage";

export default function PaymentRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="payment"><Outlet /></AppShell>}>
        <Route index element={<PaymentDashboardPage />} />
        <Route path="duration-options" element={<PaymentDurationOptionsPage />} />
        <Route path="reservations" element={<PaymentReservationsPage />} />
      </Route>
      {/* Lane Staff adds payment pages here */}
    </Routes>
  );
}