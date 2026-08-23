import { useEffect, useState } from "react";
import { getMandiPrices } from "../services/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { BarChart3 } from "lucide-react";

interface MandiPrice {
  commodity: string;
  district: string;
  date: string;
  price: number;
  arrivals_quintals: number;
}

const COMMODITIES = ["cotton", "groundnut"] as const;
const DISTRICTS = ["Rajkot", "Gondal", "Morbi", "Junagadh", "Amreli", "Surendranagar", "Bhavnagar"];

export default function MandiPricesPage() {
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [commodity, setCommodity] = useState<"cotton" | "groundnut">("cotton");

  useEffect(() => {
    getMandiPrices()
      .then(setPrices)
      .finally(() => setLoading(false));
  }, []);

  const filtered = prices.filter((p) => p.commodity === commodity);

  // Build chart data: one series per district
  const dates = [...new Set(filtered.map((p) => p.date))].sort();
  const chartData = dates.map((date) => {
    const row: Record<string, unknown> = { date };
    DISTRICTS.forEach((d) => {
      const match = filtered.find((p) => p.date === date && p.district === d);
      if (match) row[d] = match.price;
    });
    return row;
  });

  const COLORS = ["#16a34a", "#2563eb", "#d97706", "#dc2626", "#9333ea", "#0891b2", "#be185d"];

  const presentDistricts = DISTRICTS.filter((d) =>
    filtered.some((p) => p.district === d)
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="text-green-600" size={26} />
          Live Mandi Prices – Gujarat
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Real-time market arrival prices across major Gujarat mandis
        </p>
      </div>

      {/* Commodity selector */}
      <div className="flex gap-2 mb-6">
        {COMMODITIES.map((c) => (
          <button
            key={c}
            onClick={() => setCommodity(c)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
              commodity === c
                ? "bg-green-600 text-white"
                : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {c === "cotton" ? "🌿 Cotton" : "🥜 Groundnut"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading mandi prices…</div>
      ) : (
        <>
          {/* Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 capitalize">
              {commodity} Price Trend by District (₹/quintal)
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip formatter={(v, name) => [`₹${v}`, name as string]} />
                <Legend />
                {presentDistricts.map((d, i) => (
                  <Line
                    key={d}
                    type="monotone"
                    dataKey={d}
                    stroke={COLORS[i % COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 capitalize">
                All {commodity} Mandi Records
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">District</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Date</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Price (₹/qtl)</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Arrivals (qtl)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((p, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-5 py-3 text-gray-900 font-medium">{p.district}</td>
                        <td className="px-5 py-3 text-gray-600">{p.date}</td>
                        <td className="px-5 py-3 text-right font-semibold text-green-700">
                          ₹{p.price.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right text-gray-600">
                          {p.arrivals_quintals.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
