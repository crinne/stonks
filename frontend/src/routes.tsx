import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layouts/main-layout";
import CryptoPriceViewer from "./pages/Dashboard";
import JobRunsLogViewer from "./pages/JobRuns";
import ProvidersPage from "./pages/ProvidersPage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index path="/" element={<CryptoPriceViewer />} />
          <Route path="/providers-mapping" element={<ProvidersPage />} />
          <Route path="/job-logs" element={<JobRunsLogViewer />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
