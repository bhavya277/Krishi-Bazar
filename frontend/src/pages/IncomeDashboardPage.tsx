import { useState } from "react";
import { getIncomeDashboard } from "../services/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { IndianRupee, AlertCircle, TrendingUp } from "lucide-react";

export default function IncomeDashboardPage() {
  const [form, setForm] = useState({
    farmer_id: "F001",
    season: "kharif_2024",
    include_forecast: true,
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getIncomeDashboard(form);
      setResult(data);
    } catch {
      setError("Failed to load income dashboard. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const fmt = (n: number | undefined) =>
    n !== undefined ? `₹${n.toLocaleString()}` : "—";

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <IndianRupee className="text-purple-600" size={26} />
          Farmer Income Dashboard Agent
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Complete income analytics comparing realized earnings vs MSP, mandi prices, and direct-sale potential
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Farmer ID / Mobile</label>
            <input type="text" value={form.farmer_id}
              onChange={(e) => setForm((p) => ({ ...p, farmer_id: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Season</label>
            <select value={form.season}
              onChange={(e) => setForm((p) => ({ ...p, season: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 outline-none">
              <option value="kharif_2024">Kharif 2024</option>
              <option value="rabi_2024">Rabi 2024</option>
              <option value="kharif_2025">Kharif 2025</option>
            </select>
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input type="checkbox" id="forecast" checked={form.include_forecast}
              onChange={(e) => setForm((p) => ({ ...p, include_forecast: e.target.checked }))}
              className="accent-purple-600" />
            <label htmlFor="forecast" className="text-sm text-gray-700">Include Income Forecast</label>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading}
          className="mt-4 bg-purple-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors">
          {loading ? "Computing with IBM Granite AI…" : "Generate Income Report"}
        </button>
        {error && <p className="mt-3 text-red-600 text-sm flex items-center gap-1"><AlertCircle size={14} /> {error}</p>}
      </div>

      {result && (
        <div className="space-y-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-700 to-purple-600 text-white rounded-xl p-5">
            <p className="text-purple-200 text-sm">{result.season} · {result.farmer_name}</p>
            <p className="text-4xl font-black mt-1">{fmt(result.realized_income)}</p>
            <p className="text-purple-200 text-sm mt-1">Realized Income this season</p>
          </div>

          {/* Comparison cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Projected Income", value: fmt(result.projected_income), color: "text-green-700" },
              { label: "MSP Benchmark", value: fmt(result.msp_benchmark), color: "text-blue-700" },
              { label: "Middlemen Loss Est.", value: fmt(result.middlemen_loss_estimate), color: "text-red-700" },
              { label: "Direct Sale Savings", value: fmt(result.direct_sale_savings), color: "text-amber-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
                <p className="text-xs text-gray-500">{label}</p>
                <p className={`text-xl font-bold ${color} mt-1`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Monthly trend chart */}
          {result.monthly_trend && result.monthly_trend.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Monthly Income Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={result.monthly_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => [`₹${v.toLocaleString()}`, "Income"]} />
                  <Bar dataKey="income" fill="#9333ea" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Commodity breakdown */}
          {result.commodity_breakdown && (
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Commodity Breakdown</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Commodity</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Qty (qtl)</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Avg Price</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {result.commodity_breakdown.map((row: any, i: number) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium capitalize text-gray-900">
                        {row.commodity === "cotton" ? "🌿" : "🥜"} {row.commodity}
                      </td>
                      <td className="px-5 py-3 text-right text-gray-700">{row.quantity}</td>
                      <td className="px-5 py-3 text-right text-gray-700">₹{row.avg_price?.toLocaleString()}</td>
                      <td className="px-5 py-3 text-right font-semibold text-purple-700">₹{row.total?.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* AI Recommendations */}
          {result.recommendations && result.recommendations.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
              <p className="font-semibold text-purple-900 text-sm mb-2 flex items-center gap-1">
                <TrendingUp size={14} /> AI Income Recommendations
              </p>
              <ul className="space-y-1">
                {result.recommendations.map((r: string, i: number) => (
                  <li key={i} className="text-purple-800 text-sm">• {r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
