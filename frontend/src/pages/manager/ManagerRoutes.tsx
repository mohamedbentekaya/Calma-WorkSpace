import { Routes, Route } from "react-router-dom";
import ManagerDashboardPage from "./ManagerDashboardPage";

export default function ManagerRoutes() {
  return (
    <Routes>
      <Route index element={<ManagerDashboardPage />} />
      {/* Lane Staff adds manager pages here */}
    </Routes>
  );
}