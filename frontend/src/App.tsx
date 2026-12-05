import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import RequireRole from "./components/RequireRole";
import ManagerDashboardPage from "./pages/ManagerDashboardPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/manager"
        element={
          <RequireRole roles={["manager"]}>
            <ManagerDashboardPage />
          </RequireRole>
        }
      />
    </Routes>
  );
}