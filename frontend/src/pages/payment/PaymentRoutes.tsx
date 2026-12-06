import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import PaymentDashboardPage from "./PaymentDashboardPage";

export default function PaymentRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="payment"><Outlet /></AppShell>}>
        <Route index element={<PaymentDashboardPage />} />
      </Route>
      {/* Lane Staff adds payment pages here */}
    </Routes>
  );
}