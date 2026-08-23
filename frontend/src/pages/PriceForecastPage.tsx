import { useState } from "react";
import { getPriceForecast } from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, AlertCircle } from "lucide-react";

const DISTRICTS = ["Rajkot", "Gondal", "Morbi", "Junagadh", "Amreli", "Surendranagar", "Bhavnagar"];

export default function PriceForecastPage() {
  const [commodity, setCommodity] = useState("cotton");
  const [district, setDistrict] = useState("Rajkot");
  const [days, setDays] = useState(7);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPriceForecast({ commodity, district, forecast_days: days });
      setResult(data);
    } catch {
      setError("Failed to get forecast. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="text-green-600" size={26} />
          Mandi Price Forecasting Agent
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          IBM Granite LLM analyzes historical mandi data to forecast cotton & groundnut prices
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commodity</label>
            <select
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
            >
              <option value="cotton">🌿 Cotton</option>
              <option value="groundnut">🥜 Groundnut</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-green-500 outline-none"
            >
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Forecast Days: <strong>{days}</strong>
            </label>
            <input
              type="range"
              min={1}
              max={30}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full accent-green-600 mt-2"
            />
          </div>
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4 bg-green-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Forecasting with IBM Granite…" : "Generate AI Forecast"}
        </button>
        {error && (
          <p className="mt-3 text-red-600 text-sm flex items-center gap-1">
            <AlertCircle size={14} /> {error}
          </p>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-5">
          {/* Trend badge */}
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1.5 rounded-full text-sm font-semibold ${
                result.trend === "upward"
                  ? "bg-green-100 text-green-700"
                  : result.trend === "downward"
                  ? "bg-red-100 text-red-700"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              Trend: {result.trend?.toUpperCase()}
            </span>
          </div>

          {/* Chart */}
          {result.forecast && result.forecast.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">
                Price Forecast – {commodity} in {district}
              </h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={result.forecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => `₹${v}`}
                  />
                  <Tooltip formatter={(v) => [`₹${v}`, "Forecast Price"]} />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#16a34a"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* AI Recommendation */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-5">
            <h3 className="font-semibold text-green-900 mb-2">🤖 AI Recommendation</h3>
            <p className="text-green-800 text-sm">{result.recommendation}</p>
            {result.key_factors && (
              <ul className="mt-3 space-y-1">
                {result.key_factors.map((f: string, i: number) => (
                  <li key={i} className="text-green-700 text-xs flex items-center gap-1">
                    • {f}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
