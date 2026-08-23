import { Router } from "express";
import { callGranite } from "../granite.js";
import { MANDI_PRICES } from "../data/seedData.js";

export const priceForecastRouter = Router();

priceForecastRouter.post("/", async (req, res) => {
  const { commodity, district, forecast_days = 7 } = req.body;

  const recentPrices = MANDI_PRICES.filter(
    (p) => p.commodity === commodity && p.district === district
  )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  const systemPrompt = `You are an agricultural commodity price forecasting expert specializing in Gujarat's cotton and groundnut markets. 
You analyze historical mandi (wholesale market) price data and market signals to produce accurate short-term price forecasts. 
Always respond with valid JSON only — no prose, no markdown.`;

  const userPrompt = `Forecast ${commodity} prices for ${district} district in Gujarat for the next ${forecast_days} days.

Historical prices (most recent first):
${JSON.stringify(recentPrices, null, 2)}

Today's date: ${new Date().toISOString().split("T")[0]}

Respond ONLY with a JSON object in this exact format:
{
  "forecast": [{"date": "YYYY-MM-DD", "price": number, "confidence": number}],
  "trend": "upward|downward|stable",
  "recommendation": "string",
  "key_factors": ["string"]
}`;

  const raw = await callGranite(systemPrompt, userPrompt, 800);

  try {
    const parsed = JSON.parse(raw);
    res.json({ success: true, commodity, district, ...parsed });
  } catch {
    res.json({ success: true, commodity, district, raw_response: raw });
  }
});
