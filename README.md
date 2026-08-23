# 🌾 Krishi Bazaar – AI-Powered Cotton & Groundnut Market Linkage Platform

> **IBM Hackathon – Challenge 13: Economic Development**  
> IBM Bob · IBM Granite LLM · IBM Cloud watsonx.ai

---

## Overview

Gujarat is a top producer of cotton and groundnut. Farmers frequently lose 12–18% of their income to middlemen and lack access to real-time mandi price intelligence. **Krishi Bazaar** is an end-to-end Agentic AI solution that:

- Delivers **real-time mandi price data** across all major Gujarat districts
- Forecasts commodity prices **7–30 days ahead** using IBM Granite LLM
- **Matches farmers directly with verified buyers** based on grade, quantity, location, and payment terms
- Advises on **optimal storage vs immediate sale** decisions
- Provides AGMARK-aligned **AI quality grading** of crop samples
- Shows a comprehensive **Farmer Income Dashboard** with realized vs potential earnings

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                REACT FRONTEND                    │
│         Vite + Tailwind CSS + Recharts           │
│  Dashboard │ Prices │ Forecast │ Buyers │ Income  │
└─────────────────────┬───────────────────────────┘
                      │ /api/* (HTTP)
┌─────────────────────▼───────────────────────────┐
│              EXPRESS BACKEND (Port 4000)         │
│   5 AI Agent Routes + Data Routes               │
│   ─────────────────────────────────────         │
│   callGranite()  →  IBM watsonx.ai API          │
│   IBM Granite 13B Instruct v2 LLM               │
└─────────────────────┬───────────────────────────┘
                      │ stdio
┌─────────────────────▼───────────────────────────┐
│           MCP SERVER (IBM Bob Tool Layer)        │
│   5 registered tools exposing each AI agent     │
│   mandi_price_forecast                          │
│   buyer_farmer_match                            │
│   storage_selling_advisor                       │
│   quality_grading_assist                        │
│   farmer_income_dashboard                       │
└─────────────────────────────────────────────────┘
```

---

## AI Agents

| Agent | Tool Name | Description |
|---|---|---|
| 📈 Mandi Price Forecasting | `mandi_price_forecast` | 7–30 day price forecasts using historical data + Granite LLM |
| 🤝 Buyer-Farmer Matching | `buyer_farmer_match` | AI-ranked verified buyer list based on commodity, grade, distance, payment |
| 🏭 Storage & Timing Advisor | `storage_selling_advisor` | Hold vs sell recommendation with net gain calculation |
| ⭐ Quality Grading | `quality_grading_assist` | AGMARK/FCI grade assignment with improvement suggestions |
| 💰 Income Dashboard | `farmer_income_dashboard` | Realized income vs MSP vs middlemen loss analysis |

---

## Quick Start

### Prerequisites
- Node.js 20+
- IBM watsonx.ai account (for live Granite LLM responses)

### 1. Install dependencies
```bash
cd cotton-groundnut-platform
npm run install:all
```

### 2. Configure environment
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your WATSONX_API_KEY and WATSONX_PROJECT_ID
```

### 3. Run backend
```bash
npm run dev:backend
# Server starts on http://localhost:4000
```

### 4. Run frontend (new terminal)
```bash
npm run dev:frontend
# App opens on http://localhost:3000
```

### 5. Build & register MCP Server with IBM Bob
```bash
npm run build:mcp
```
Then add to Bob's `mcp.json`:
```json
{
  "mcpServers": {
    "cotton-groundnut-platform": {
      "command": "node",
      "args": ["<absolute-path>/cotton-groundnut-platform/mcp-server/build/index.js"],
      "env": {
        "BACKEND_URL": "http://localhost:4000"
      }
    }
  }
}
```

---

## IBM Cloud watsonx.ai Integration

The backend calls IBM Granite LLM via the watsonx.ai REST API:

1. **IAM Token Exchange** – API key → Bearer token
2. **Generation Request** – Structured Granite prompt with system + user roles
3. **JSON Response Parsing** – Structured output for all 5 agent endpoints
4. **Graceful Fallback** – Mock data returned when credentials are not configured (dev mode)

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/mandi-prices` | All mandi prices |
| `GET` | `/api/mandi-prices/:commodity/:district` | Filtered prices |
| `POST` | `/api/agents/price-forecast` | Granite price forecast |
| `POST` | `/api/agents/buyer-match` | AI buyer matching |
| `POST` | `/api/agents/storage-advisor` | Storage timing advice |
| `POST` | `/api/agents/quality-grading` | AGMARK quality grading |
| `POST` | `/api/agents/income-dashboard` | Income analytics |

---

## Technology Stack

- **AI/LLM**: IBM Granite 13B Instruct v2 via IBM Cloud watsonx.ai
- **MCP Layer**: `@modelcontextprotocol/server` – 5 registered agentic tools for IBM Bob
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React 18 + Vite + Tailwind CSS + Recharts
- **Data**: Seed data simulating Gujarat APMC/mandi records (replaceable with live AgMarkNet API)

---

*IBM Hackathon Challenge 13 – Economic Development · Gujarat, India*
