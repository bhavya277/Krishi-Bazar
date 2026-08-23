#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:4000";

const server = new McpServer({
  name: "cotton-groundnut-market-platform",
  version: "1.0.0",
});

// ─── Helper ───────────────────────────────────────────────────────────────────
async function callBackend(path: string, body: Record<string, unknown>) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Backend ${path} returned ${res.status}`);
  return res.json();
}

// ─── Agent 1: Mandi Price Forecasting Agent ──────────────────────────────────
server.registerTool(
  "mandi_price_forecast",
  {
    description:
      "Forecasts mandi prices for cotton and groundnut for a given district over the next 7–30 days using IBM Granite LLM.",
    inputSchema: {
      commodity: z.enum(["cotton", "groundnut"]).describe("Commodity type"),
      district: z.string().describe("Gujarat district name, e.g. Rajkot"),
      forecast_days: z.number().int().min(1).max(30).default(7).describe("Number of days to forecast"),
    },
  },
  async ({ commodity, district, forecast_days }) => {
    try {
      const data = await callBackend("/api/agents/price-forecast", { commodity, district, forecast_days });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: `Price forecast failed: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
    }
  }
);

// ─── Agent 2: Direct Buyer-Farmer Matching Agent ─────────────────────────────
server.registerTool(
  "buyer_farmer_match",
  {
    description:
      "Matches farmers with verified buyers based on commodity type, grade, quantity, location, and preferred payment terms.",
    inputSchema: {
      farmer_id: z.string().describe("Unique farmer ID or mobile number"),
      commodity: z.enum(["cotton", "groundnut"]).describe("Commodity type"),
      grade: z.enum(["A", "B", "C"]).describe("Quality grade of the produce"),
      quantity_quintals: z.number().positive().describe("Quantity available in quintals"),
      district: z.string().describe("Farmer's district for proximity matching"),
      preferred_payment: z.enum(["immediate", "7_days", "30_days"]).default("immediate").describe("Preferred payment terms"),
    },
  },
  async ({ farmer_id, commodity, grade, quantity_quintals, district, preferred_payment }) => {
    try {
      const data = await callBackend("/api/agents/buyer-match", { farmer_id, commodity, grade, quantity_quintals, district, preferred_payment });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: `Buyer matching failed: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
    }
  }
);

// ─── Agent 3: Storage & Selling Timing Advisor Agent ─────────────────────────
server.registerTool(
  "storage_selling_advisor",
  {
    description:
      "Advises farmers on optimal selling or storage timing based on price forecasts, storage capacity, and carrying costs.",
    inputSchema: {
      commodity: z.enum(["cotton", "groundnut"]).describe("Commodity type"),
      district: z.string().describe("District name"),
      current_stock_quintals: z.number().positive().describe("Current stock in quintals"),
      storage_type: z.enum(["home", "warehouse", "cold_storage"]).default("home").describe("Storage facility type"),
      harvest_date: z.string().describe("Date of harvest in YYYY-MM-DD format"),
      target_price_per_quintal: z.number().optional().describe("Farmer's target price per quintal (optional)"),
    },
  },
  async ({ commodity, district, current_stock_quintals, storage_type, harvest_date, target_price_per_quintal }) => {
    try {
      const data = await callBackend("/api/agents/storage-advisor", { commodity, district, current_stock_quintals, storage_type, harvest_date, target_price_per_quintal });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: `Storage advisor failed: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
    }
  }
);

// ─── Agent 4: Quality Grading Assistance Agent ───────────────────────────────
server.registerTool(
  "quality_grading_assist",
  {
    description:
      "Analyzes crop quality parameters and recommends a grade (A/B/C) with expected price impact and improvement suggestions.",
    inputSchema: {
      commodity: z.enum(["cotton", "groundnut"]).describe("Commodity type"),
      moisture_percent: z.number().min(0).max(100).describe("Moisture content percentage"),
      impurity_percent: z.number().min(0).max(100).describe("Impurity/foreign matter percentage"),
      oil_content_percent: z.number().min(0).max(100).optional().describe("Oil content percentage (groundnut only)"),
      staple_length_mm: z.number().optional().describe("Staple/fibre length in mm (cotton only)"),
      appearance: z.enum(["excellent", "good", "average", "poor"]).describe("Visual appearance assessment"),
      district: z.string().describe("District for local market context"),
    },
  },
  async ({ commodity, moisture_percent, impurity_percent, oil_content_percent, staple_length_mm, appearance, district }) => {
    try {
      const data = await callBackend("/api/agents/quality-grading", { commodity, moisture_percent, impurity_percent, oil_content_percent, staple_length_mm, appearance, district });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: `Quality grading failed: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
    }
  }
);

// ─── Agent 5: Farmer Income Dashboard Agent ──────────────────────────────────
server.registerTool(
  "farmer_income_dashboard",
  {
    description:
      "Generates a comprehensive income summary including realized income, middlemen loss, and price comparison vs MSP.",
    inputSchema: {
      farmer_id: z.string().describe("Unique farmer ID or mobile number"),
      season: z.enum(["kharif_2024", "rabi_2024", "kharif_2025"]).describe("Agricultural season"),
      include_forecast: z.boolean().default(true).describe("Include forward-looking income projection"),
    },
  },
  async ({ farmer_id, season, include_forecast }) => {
    try {
      const data = await callBackend("/api/agents/income-dashboard", { farmer_id, season, include_forecast });
      return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text" as const, text: `Income dashboard failed: ${err instanceof Error ? err.message : String(err)}` }], isError: true };
    }
  }
);

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Cotton & Groundnut Market Platform MCP Server running on stdio");
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});
