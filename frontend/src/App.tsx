import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import PriceForecastPage from "./pages/PriceForecastPage";
import BuyerMatchPage from "./pages/BuyerMatchPage";
import StorageAdvisorPage from "./pages/StorageAdvisorPage";
import QualityGradingPage from "./pages/QualityGradingPage";
import IncomeDashboardPage from "./pages/IncomeDashboardPage";
import MandiPricesPage from "./pages/MandiPricesPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="prices" element={<MandiPricesPage />} />
          <Route path="price-forecast" element={<PriceForecastPage />} />
          <Route path="buyer-match" element={<BuyerMatchPage />} />
          <Route path="storage-advisor" element={<StorageAdvisorPage />} />
          <Route path="quality-grading" element={<QualityGradingPage />} />
          <Route path="income" element={<IncomeDashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
