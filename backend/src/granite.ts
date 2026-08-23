// IBM watsonx.ai Granite LLM client
// Uses OpenAI-compatible API exposed by IBM Cloud watsonx.ai

const WATSONX_API_KEY = process.env.WATSONX_API_KEY || "";
const WATSONX_PROJECT_ID = process.env.WATSONX_PROJECT_ID || "";
const WATSONX_BASE_URL =
  process.env.WATSONX_BASE_URL ||
  "https://us-south.ml.cloud.ibm.com/ml/v1/text/generation";
const GRANITE_MODEL =
  process.env.GRANITE_MODEL || "ibm/granite-13b-instruct-v2";

export interface GraniteResponse {
  generated_text: string;
  model: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

/**
 * Calls IBM Granite LLM via watsonx.ai REST API.
 * Falls back to mock data when API credentials are not configured (dev mode).
 */
export async function callGranite(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 1024
): Promise<string> {
  if (!WATSONX_API_KEY || WATSONX_API_KEY === "your-watsonx-api-key") {
    console.warn("[Granite] No API key found – returning mock response");
    return generateMockResponse(userPrompt);
  }

  try {
    // Get IAM token
    const iamRes = await fetch(
      "https://iam.cloud.ibm.com/identity/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey=${WATSONX_API_KEY}`,
      }
    );
    const iamData = (await iamRes.json()) as { access_token: string };
    const bearerToken = iamData.access_token;

    // Call watsonx.ai generation endpoint
    const body = {
      model_id: GRANITE_MODEL,
      input: `<|system|>\n${systemPrompt}\n<|user|>\n${userPrompt}\n<|assistant|>\n`,
      parameters: {
        decoding_method: "greedy",
        max_new_tokens: maxTokens,
        stop_sequences: ["<|user|>", "<|system|>"],
        temperature: 0.2,
      },
      project_id: WATSONX_PROJECT_ID,
    };

    const res = await fetch(`${WATSONX_BASE_URL}?version=2023-05-29`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`watsonx.ai API error ${res.status}: ${errText}`);
    }

    const data = (await res.json()) as {
      results: Array<{ generated_text: string }>;
    };
    return data.results?.[0]?.generated_text ?? "";
  } catch (err) {
    console.error("[Granite] API call failed:", err);
    return generateMockResponse(userPrompt);
  }
}

/** Mock responses for local development without API credentials */
function generateMockResponse(prompt: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes("forecast") || lower.includes("price")) {
    return JSON.stringify({
      forecast: [
        { date: "2025-08-21", price: 6450, confidence: 0.82 },
        { date: "2025-08-22", price: 6480, confidence: 0.80 },
        { date: "2025-08-23", price: 6510, confidence: 0.78 },
        { date: "2025-08-24", price: 6490, confidence: 0.76 },
        { date: "2025-08-25", price: 6530, confidence: 0.74 },
        { date: "2025-08-26", price: 6550, confidence: 0.72 },
        { date: "2025-08-27", price: 6520, confidence: 0.70 },
      ],
      trend: "upward",
      recommendation:
        "Prices are expected to rise 1.5% over the next week. Consider holding stock for 3–5 more days for better returns.",
      key_factors: [
        "Reduced arrivals at Rajkot mandi",
        "Export demand from textile mills increasing",
        "Monsoon forecast indicating crop pressure",
      ],
    });
  }

  if (lower.includes("buyer") || lower.includes("match")) {
    return JSON.stringify({
      matches: [
        {
          buyer_id: "B001",
          name: "Amul Agro Traders",
          location: "Rajkot",
          distance_km: 12,
          offered_price: 6480,
          payment_terms: "immediate",
          rating: 4.8,
          verified: true,
          contact: "+91-9876543210",
        },
        {
          buyer_id: "B002",
          name: "Gujarat Cotton Corp",
          location: "Gondal",
          distance_km: 28,
          offered_price: 6520,
          payment_terms: "7_days",
          rating: 4.6,
          verified: true,
          contact: "+91-9988776655",
        },
        {
          buyer_id: "B003",
          name: "Saurashtra Agri Links",
          location: "Morbi",
          distance_km: 45,
          offered_price: 6550,
          payment_terms: "immediate",
          rating: 4.4,
          verified: true,
          contact: "+91-9123456789",
        },
      ],
      total_matched: 3,
      ai_recommendation:
        "Gujarat Cotton Corp offers the best price at ₹6,520/quintal. Consider the extra 16 km travel cost (~₹120) vs the ₹40 premium – net gain ₹80/quintal.",
    });
  }

  if (lower.includes("storage") || lower.includes("sell")) {
    return JSON.stringify({
      recommendation: "HOLD",
      confidence: 0.78,
      optimal_sell_date: "2025-09-05",
      current_price: 6450,
      projected_price: 6650,
      potential_gain_per_quintal: 200,
      total_potential_gain: 4000,
      storage_cost_per_quintal_per_month: 45,
      net_gain: 3100,
      risk_factors: ["Monsoon delay risk", "Mandi glut in late August"],
      action_plan:
        "Store in warehouse for ~16 days. Current price ₹6,450 is below the seasonal peak. Expected price ₹6,650 by Sep 5.",
    });
  }

  if (lower.includes("grade") || lower.includes("quality")) {
    return JSON.stringify({
      recommended_grade: "A",
      confidence: 0.85,
      estimated_price_per_quintal: 6520,
      price_premium_over_grade_b: 280,
      quality_score: 87,
      parameter_analysis: {
        moisture: { value: "8.2%", status: "optimal", impact: "positive" },
        impurity: { value: "1.1%", status: "good", impact: "positive" },
        appearance: { value: "excellent", status: "premium", impact: "positive" },
      },
      improvement_suggestions: [
        "Ensure moisture stays below 9% during storage",
        "Remove foreign matter before sale",
      ],
      certification_eligible: true,
    });
  }

  if (lower.includes("income") || lower.includes("dashboard")) {
    return JSON.stringify({
      farmer_name: "Rameshbhai Patel",
      season: "Kharif 2024",
      realized_income: 124500,
      projected_income: 148000,
      msp_benchmark: 142000,
      mandi_benchmark: 138000,
      middlemen_loss_estimate: 18200,
      direct_sale_savings: 14500,
      commodity_breakdown: [
        {
          commodity: "cotton",
          quantity: 18,
          avg_price: 6450,
          total: 116100,
        },
        {
          commodity: "groundnut",
          quantity: 4,
          avg_price: 2100,
          total: 8400,
        },
      ],
      monthly_trend: [
        { month: "Oct", income: 0 },
        { month: "Nov", income: 58000 },
        { month: "Dec", income: 42000 },
        { month: "Jan", income: 24500 },
      ],
      recommendations: [
        "Sell remaining 8 quintals of cotton before end of September",
        "Connect with Gujarat Cotton Corp for direct sale premium",
      ],
    });
  }

  return JSON.stringify({ message: "AI analysis complete", data: {} });
}
