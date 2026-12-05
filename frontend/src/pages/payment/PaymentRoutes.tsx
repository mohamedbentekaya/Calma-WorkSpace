import { Routes, Route } from "react-router-dom";
import PaymentDashboardPage from "./PaymentDashboardPage";

export default function PaymentRoutes() {
  return (
    <Routes>
      <Route index element={<PaymentDashboardPage />} />
      {/* Lane Staff adds payment pages here */}
    </Routes>
  );
}