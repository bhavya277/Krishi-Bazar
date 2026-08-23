import express from "express";
import cors from "cors";
import { priceForecastRouter } from "./routes/priceForecast.js";
import { buyerMatchRouter } from "./routes/buyerMatch.js";
import { storageAdvisorRouter } from "./routes/storageAdvisor.js";
import { qualityGradingRouter } from "./routes/qualityGrading.js";
import { incomeDashboardRouter } from "./routes/incomeDashboard.js";
import { mandiPricesRouter } from "./routes/mandiPrices.js";
import { farmersRouter } from "./routes/farmers.js";
import { buyersRouter } from "./routes/buyers.js";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "cotton-groundnut-platform-backend" });
});

// AI Agent Routes
app.use("/api/agents/price-forecast", priceForecastRouter);
app.use("/api/agents/buyer-match", buyerMatchRouter);
app.use("/api/agents/storage-advisor", storageAdvisorRouter);
app.use("/api/agents/quality-grading", qualityGradingRouter);
app.use("/api/agents/income-dashboard", incomeDashboardRouter);

// Data Routes
app.use("/api/mandi-prices", mandiPricesRouter);
app.use("/api/farmers", farmersRouter);
app.use("/api/buyers", buyersRouter);

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});

export default app;
