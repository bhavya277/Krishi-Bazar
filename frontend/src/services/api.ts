import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// ─── Mandi Prices ─────────────────────────────────────────────────────────────
export const getMandiPrices = () =>
  api.get("/mandi-prices").then((r) => r.data.data);

export const getMandiPricesByDistrict = (commodity: string, district: string) =>
  api.get(`/mandi-prices/${commodity}/${district}`).then((r) => r.data);

// ─── AI Agents ────────────────────────────────────────────────────────────────
export const getPriceForecast = (body: {
  commodity: string;
  district: string;
  forecast_days?: number;
}) => api.post("/agents/price-forecast", body).then((r) => r.data);

export const getBuyerMatch = (body: {
  farmer_id: string;
  commodity: string;
  grade: string;
  quantity_quintals: number;
  district: string;
  preferred_payment?: string;
}) => api.post("/agents/buyer-match", body).then((r) => r.data);

export const getStorageAdvice = (body: {
  commodity: string;
  district: string;
  current_stock_quintals: number;
  storage_type: string;
  harvest_date: string;
  target_price_per_quintal?: number;
}) => api.post("/agents/storage-advisor", body).then((r) => r.data);

export const getQualityGrade = (body: {
  commodity: string;
  moisture_percent: number;
  impurity_percent: number;
  oil_content_percent?: number;
  staple_length_mm?: number;
  appearance: string;
  district: string;
}) => api.post("/agents/quality-grading", body).then((r) => r.data);

export const getIncomeDashboard = (body: {
  farmer_id: string;
  season: string;
  include_forecast?: boolean;
}) => api.post("/agents/income-dashboard", body).then((r) => r.data);

// ─── Farmers & Buyers ─────────────────────────────────────────────────────────
export const getFarmers = () => api.get("/farmers").then((r) => r.data.data);
export const getBuyers = () => api.get("/buyers").then((r) => r.data.data);
