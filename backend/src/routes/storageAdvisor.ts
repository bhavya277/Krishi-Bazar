import { Router } from "express";
import { callGranite } from "../granite.js";
import { MANDI_PRICES } from "../data/seedData.js";

export const storageAdvisorRouter = Router();

storageAdvisorRouter.post("/", async (req, res) => {
  const {
    commodity,
    district,
    current_stock_quintals,
    storage_type,
    harvest_date,
    target_price_per_quintal,
  } = req.body;

  const latestPrices = MANDI_PRICES.filter(
    (p) => p.commodity === commodity && p.district === district
  ).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const storageCostMap: Record<string, number> = {
    home: 20,
    warehouse: 45,
    cold_storage: 80,
  };
  const costPerQuintalPerMonth = storageCostMap[storage_type] || 45;

  const systemPrompt = `You are an agricultural storage and market timing expert for Gujarat's commodity markets.
You analyze price trends, carrying costs, and market seasonality to recommend optimal sell/hold decisions.
Respond ONLY with valid JSON.`;

  const userPrompt = `Advise farmer on whether to SELL NOW or HOLD stock.

Commodity: ${commodity}
District: ${district}
Current stock: ${current_stock_quintals} quintals
Storage type: ${storage_type} (cost: ₹${costPerQuintalPerMonth}/quintal/month)
Harvest date: ${harvest_date}
Target price: ${target_price_per_quintal ? `₹${target_price_per_quintal}` : "Not specified"}
Today: ${new Date().toISOString().split("T")[0]}

Recent mandi prices:
${JSON.stringify(latestPrices, null, 2)}

Respond ONLY with JSON:
{
  "recommendation": "SELL_NOW|HOLD|PARTIAL_SELL",
  "confidence": number,
  "optimal_sell_date": "YYYY-MM-DD",
  "current_price": number,
  "projected_price": number,
  "potential_gain_per_quintal": number,
  "total_potential_gain": number,
  "storage_cost_per_quintal_per_month": number,
  "net_gain": number,
  "risk_factors": ["string"],
  "action_plan": "string"
}`;

  const raw = await callGranite(systemPrompt, userPrompt, 800);

  try {
    const parsed = JSON.parse(raw);
    res.json({ success: true, commodity, district, ...parsed });
  } catch {
    res.json({ success: true, commodity, district, raw_response: raw });
  }
});
