import { Routes, Route } from "react-router-dom";
import CustomerDashboardPage from "./CustomerDashboardPage";

export default function CustomerRoutes() {
  return (
    <Routes>
      <Route index element={<CustomerDashboardPage />} />
      {/* Lane Customer adds customer pages here */}
    </Routes>
  );
}