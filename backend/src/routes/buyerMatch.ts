import { Router } from "express";
import { callGranite } from "../granite.js";
import { BUYERS } from "../data/seedData.js";

export const buyerMatchRouter = Router();

buyerMatchRouter.post("/", async (req, res) => {
  const {
    farmer_id,
    commodity,
    grade,
    quantity_quintals,
    district,
    preferred_payment,
  } = req.body;

  // Filter eligible buyers
  const eligibleBuyers = BUYERS.filter(
    (b) =>
      b.commodities.includes(commodity) &&
      b.grades_accepted.includes(grade) &&
      b.min_quantity_quintals <= quantity_quintals &&
      b.max_quantity_quintals >= quantity_quintals &&
      b.payment_terms.includes(preferred_payment)
  );

  const systemPrompt = `You are a market linkage AI that matches farmers with verified buyers in Gujarat. 
You rank buyers based on price, proximity, reliability, and payment compatibility. 
Respond ONLY with valid JSON — no prose.`;

  const userPrompt = `Match farmer ${farmer_id} from ${district} district with buyers for:
- Commodity: ${commodity}
- Grade: ${grade}  
- Quantity: ${quantity_quintals} quintals
- Preferred payment: ${preferred_payment}

Eligible buyers in database:
${JSON.stringify(eligibleBuyers, null, 2)}

Respond ONLY with JSON:
{
  "matches": [{"buyer_id": "string", "name": "string", "location": "string", "distance_km": number, "offered_price": number, "payment_terms": "string", "rating": number, "verified": boolean, "contact": "string"}],
  "total_matched": number,
  "ai_recommendation": "string"
}`;

  const raw = await callGranite(systemPrompt, userPrompt, 700);

  try {
    const parsed = JSON.parse(raw);
    res.json({ success: true, farmer_id, ...parsed });
  } catch {
    // Fallback: return raw eligible buyers
    res.json({
      success: true,
      farmer_id,
      matches: eligibleBuyers,
      total_matched: eligibleBuyers.length,
      raw_response: raw,
    });
  }
});
