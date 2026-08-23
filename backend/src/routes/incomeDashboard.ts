import { Router } from "express";
import { callGranite } from "../granite.js";
import { FARMERS, MSP } from "../data/seedData.js";

export const incomeDashboardRouter = Router();

incomeDashboardRouter.post("/", async (req, res) => {
  const { farmer_id, season, include_forecast } = req.body;

  const farmer = FARMERS.find(
    (f) => f.id === farmer_id || f.mobile === farmer_id
  );

  if (!farmer) {
    res.status(404).json({ success: false, error: "Farmer not found" });
    return;
  }

  const systemPrompt = `You are an agricultural income analytics AI for Gujarat farmers.
You produce comprehensive income summaries comparing realized income, MSP benchmarks, and direct sale opportunities.
Respond ONLY with valid JSON.`;

  const userPrompt = `Generate income dashboard for farmer: ${JSON.stringify(farmer, null, 2)}

Season: ${season}
Include forecast: ${include_forecast}
MSP Reference: ${JSON.stringify(MSP, null, 2)}

Compute:
- Realized income (assume standard production based on land size)
- Projected income if unsold stock is sold at current prices
- Middlemen loss estimate (typical 12–18% of mandi price lost to middlemen)
- Direct sale savings potential

Respond ONLY with JSON:
{
  "farmer_name": "string",
  "season": "string",
  "realized_income": number,
  "projected_income": number,
  "msp_benchmark": number,
  "mandi_benchmark": number,
  "middlemen_loss_estimate": number,
  "direct_sale_savings": number,
  "commodity_breakdown": [{"commodity": "string", "quantity": number, "avg_price": number, "total": number}],
  "monthly_trend": [{"month": "string", "income": number}],
  "recommendations": ["string"]
}`;

  const raw = await callGranite(systemPrompt, userPrompt, 900);

  try {
    const parsed = JSON.parse(raw);
    res.json({ success: true, farmer_id, ...parsed });
  } catch {
    res.json({ success: true, farmer_id, farmer_name: farmer.name, raw_response: raw });
  }
});
