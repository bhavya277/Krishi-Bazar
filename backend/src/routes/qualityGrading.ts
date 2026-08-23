import { Router } from "express";
import { callGranite } from "../granite.js";

export const qualityGradingRouter = Router();

qualityGradingRouter.post("/", async (req, res) => {
  const {
    commodity,
    moisture_percent,
    impurity_percent,
    oil_content_percent,
    staple_length_mm,
    appearance,
    district,
  } = req.body;

  // FCI / AGMARK grading thresholds
  const thresholds: Record<string, Record<string, { moisture: [number, number]; impurity: [number, number] }>> = {
    cotton: {
      A: { moisture: [0, 8.5], impurity: [0, 1.5] },
      B: { moisture: [0, 10], impurity: [0, 3] },
      C: { moisture: [0, 12], impurity: [0, 5] },
    },
    groundnut: {
      A: { moisture: [0, 7], impurity: [0, 1] },
      B: { moisture: [0, 9], impurity: [0, 2.5] },
      C: { moisture: [0, 11], impurity: [0, 5] },
    },
  };

  const systemPrompt = `You are a certified commodity grading expert (AGMARK/FCI standards) for Gujarat.
You assess crop quality parameters and assign standard grades with market price implications.
Respond ONLY with valid JSON.`;

  const userPrompt = `Grade this ${commodity} sample from ${district}:

Moisture content: ${moisture_percent}%
Impurity/foreign matter: ${impurity_percent}%
${oil_content_percent !== undefined ? `Oil content: ${oil_content_percent}% (for groundnut)` : ""}
${staple_length_mm !== undefined ? `Staple length: ${staple_length_mm}mm (for cotton)` : ""}
Visual appearance: ${appearance}

Reference AGMARK/FCI thresholds:
${JSON.stringify(thresholds[commodity], null, 2)}

Respond ONLY with JSON:
{
  "recommended_grade": "A|B|C",
  "confidence": number,
  "estimated_price_per_quintal": number,
  "price_premium_over_grade_b": number,
  "quality_score": number,
  "parameter_analysis": {
    "moisture": {"value": "string", "status": "optimal|good|marginal|poor", "impact": "positive|neutral|negative"},
    "impurity": {"value": "string", "status": "string", "impact": "string"},
    "appearance": {"value": "string", "status": "string", "impact": "string"}
  },
  "improvement_suggestions": ["string"],
  "certification_eligible": boolean
}`;

  const raw = await callGranite(systemPrompt, userPrompt, 700);

  try {
    const parsed = JSON.parse(raw);
    res.json({ success: true, commodity, district, ...parsed });
  } catch {
    res.json({ success: true, commodity, district, raw_response: raw });
  }
});
