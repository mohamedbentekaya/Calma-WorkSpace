import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import RequireRole from "./components/shared/RequireRole";
import ManagerRoutes from "./pages/manager/ManagerRoutes";
import PaymentRoutes from "./pages/payment/PaymentRoutes";
import CustomerRoutes from "./pages/customer/CustomerRoutes";
import MonitoringRoutes from "./pages/monitoring/MonitoringRoutes";

export default function App() {
  //Note the `/*` at the end of each path. It lets each lane router handle everything under its prefix.
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/manager/*"
        element={
          <RequireRole roles={["manager"]}>
            <ManagerRoutes />
          </RequireRole>
        }
      />
      <Route
        path="/payment/*"
        element={
          <RequireRole roles={["payment_agent"]}>
            <PaymentRoutes />
          </RequireRole>
        }
      />
      <Route
        path="/customer/*"
        element={
          <RequireRole roles={["customer"]}>
            <CustomerRoutes />
          </RequireRole>
        }
      />
      <Route
        path="/monitoring/*"
        element={
          <RequireRole roles={["monitoring_agent"]}>
            <MonitoringRoutes />
          </RequireRole>
        }
      />
    </Routes>
  );
}