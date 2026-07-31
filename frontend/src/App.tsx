import { lazy, Suspense, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { LoadingState } from "./components/shared/LoadingState";
import { LoginPage } from "./pages/LoginPage";

const AdminPage = lazy(() => import("./pages/AdminPage").then((module) => ({ default: module.AdminPage })));
const AlertsPage = lazy(() => import("./pages/AlertsPage").then((module) => ({ default: module.AlertsPage })));
const DashboardPage = lazy(() =>
  import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage }))
);
const DistrictsPage = lazy(() =>
  import("./pages/DistrictsPage").then((module) => ({ default: module.DistrictsPage }))
);
const FeedbackPage = lazy(() =>
  import("./pages/FeedbackPage").then((module) => ({ default: module.FeedbackPage }))
);
const MobilePage = lazy(() => import("./pages/MobilePage").then((module) => ({ default: module.MobilePage })));
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((module) => ({ default: module.NotFoundPage }))
);

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("action-network-token"));
  if (!token) return <LoginPage onLogin={setToken} />;
  return (
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="feedback" element={<FeedbackPage />} />
          <Route path="districts" element={<DistrictsPage />} />
          <Route path="mobile" element={<MobilePage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
