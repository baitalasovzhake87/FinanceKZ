import { Routes, Route } from "react-router-dom";

import DashboardPage from "../pages/DashboardPage";
import PointsPage from "../pages/PointsPage";
import EmployeesPage from "../pages/EmployeesPage";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/points" element={<PointsPage />} />
      <Route path="/employees" element={<EmployeesPage />} />
    </Routes>
  );
}