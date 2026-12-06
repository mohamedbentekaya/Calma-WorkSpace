import { Routes, Route, Outlet } from "react-router-dom";
import AppShell from "../../components/shared/AppShell";
import CustomerDashboardPage from "./CustomerDashboardPage";

export default function CustomerRoutes() {
  return (
    <Routes>
      <Route element={<AppShell role="customer"><Outlet /></AppShell>}>
        <Route index element={<CustomerDashboardPage />} />
      </Route>
      {/* Lane Customer adds customer pages here */}
    </Routes>
  );
}