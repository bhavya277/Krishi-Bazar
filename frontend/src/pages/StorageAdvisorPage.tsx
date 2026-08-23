import { useState } from "react";
import { getStorageAdvice } from "../services/api";
import { Warehouse, AlertCircle } from "lucide-react";

const DISTRICTS = ["Rajkot", "Gondal", "Morbi", "Junagadh", "Amreli", "Surendranagar"];

export default function StorageAdvisorPage() {
  const [form, setForm] = useState({
    commodity: "cotton",
    district: "Rajkot",
    current_stock_quintals: 20,
    storage_type: "warehouse",
    harvest_date: "2025-07-15",
    target_price_per_quintal: "",
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (k: string, v: string | number) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const payload: any = { ...form, current_stock_quintals: Number(form.current_stock_quintals) };
      if (!payload.target_price_per_quintal) delete payload.target_price_per_quintal;
      else payload.target_price_per_quintal = Number(payload.target_price_per_quintal);
      const data = await getStorageAdvice(payload);
      setResult(data);
    } catch {
      setError("Failed to get storage advice. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const RecommendationBadge = ({ rec }: { rec: string }) => {
    if (rec === "SELL_NOW")
      return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full font-bold text-sm">🚨 SELL NOW</span>;
    if (rec === "HOLD")
      return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold text-sm">✅ HOLD STOCK</span>;
    return <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold text-sm">⚠️ PARTIAL SELL</span>;
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Warehouse className="text-amber-600" size={26} />
          Storage & Selling Timing Advisor Agent
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          AI balances price forecasts vs carrying costs to recommend optimal sell or hold timing
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commodity</label>
            <select value={form.commodity} onChange={(e) => handleChange("commodity", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="cotton">🌿 Cotton</option>
              <option value="groundnut">🥜 Groundnut</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
            <select value={form.district} onChange={(e) => handleChange("district", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none">
              {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Current Stock (quintals)</label>
            <input type="number" value={form.current_stock_quintals}
              onChange={(e) => handleChange("current_stock_quintals", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Storage Type</label>
            <select value={form.storage_type} onChange={(e) => handleChange("storage_type", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none">
              <option value="home">🏠 Home Storage</option>
              <option value="warehouse">🏭 Warehouse</option>
              <option value="cold_storage">❄️ Cold Storage</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Date</label>
            <input type="date" value={form.harvest_date}
              onChange={(e) => handleChange("harvest_date", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Price (₹/qtl, optional)</label>
            <input type="number" value={form.target_price_per_quintal} placeholder="e.g. 6800"
              onChange={(e) => handleChange("target_price_per_quintal", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500 outline-none" />
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading}
          className="mt-4 bg-amber-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-amber-700 disabled:opacity-50 transition-colors">
          {loading ? "Analyzing with IBM Granite AI…" : "Get Storage & Timing Advice"}
        </button>
        {error && <p className="mt-3 text-red-600 text-sm flex items-center gap-1"><AlertCircle size={14} /> {error}</p>}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-4 mb-4">
              <RecommendationBadge rec={result.recommendation} />
              <span className="text-sm text-gray-500">
                AI Confidence: <strong>{Math.round((result.confidence || 0) * 100)}%</strong>
              </span>
            </div>
            <p className="text-gray-700 text-sm">{result.action_plan}</p>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Current Price", value: `₹${result.current_price?.toLocaleString()}`, color: "text-gray-900" },
                { label: "Projected Price", value: `₹${result.projected_price?.toLocaleString()}`, color: "text-green-700" },
                { label: "Net Gain", value: `₹${result.net_gain?.toLocaleString()}`, color: "text-blue-700" },
                { label: "Optimal Sell Date", value: result.optimal_sell_date, color: "text-purple-700" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className={`font-bold mt-1 ${color}`}>{value}</p>
                </div>
              ))}
            </div>
          </div>

          {result.risk_factors && result.risk_factors.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="font-semibold text-amber-900 text-sm mb-2">⚠️ Risk Factors</p>
              <ul className="space-y-1">
                {result.risk_factors.map((r: string, i: number) => (
                  <li key={i} className="text-amber-800 text-sm">• {r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
