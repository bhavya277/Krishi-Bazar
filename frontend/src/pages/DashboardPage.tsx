import { useEffect, useState } from "react";
import { getMandiPrices } from "../services/api";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Wheat,
  IndianRupee,
  Activity,
} from "lucide-react";

interface MandiPrice {
  commodity: string;
  district: string;
  date: string;
  price: number;
  arrivals_quintals: number;
}

const KPICard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
}) => (
  <div className="bg-white rounded-xl border border-gray-200 p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
    </div>
  </div>
);

export default function DashboardPage() {
  const [prices, setPrices] = useState<MandiPrice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMandiPrices()
      .then(setPrices)
      .finally(() => setLoading(false));
  }, []);

  const latest = prices.filter((p) => p.date === "2025-08-20");
  const cottonLatest = latest.filter((p) => p.commodity === "cotton");
  const groundnutLatest = latest.filter((p) => p.commodity === "groundnut");

  const avgCotton =
    cottonLatest.length
      ? Math.round(cottonLatest.reduce((s, p) => s + p.price, 0) / cottonLatest.length)
      : 0;
  const avgGroundnut =
    groundnutLatest.length
      ? Math.round(groundnutLatest.reduce((s, p) => s + p.price, 0) / groundnutLatest.length)
      : 0;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          🌾 Farmers' Market Intelligence Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Real-time price intelligence · Buyer connections · AI-powered insights · Gujarat, India
        </p>
      </div>

      {/* AI Agents Status */}
      <div className="mb-6 bg-gradient-to-r from-green-700 to-green-600 rounded-xl p-5 text-white">
        <h2 className="font-semibold text-lg mb-3">⚡ Active AI Agents (IBM Granite LLM)</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { name: "Mandi Price Forecasting", emoji: "📈" },
            { name: "Buyer-Farmer Matching", emoji: "🤝" },
            { name: "Storage & Timing Advisor", emoji: "🏭" },
            { name: "Quality Grading Assistance", emoji: "⭐" },
            { name: "Farmer Income Dashboard", emoji: "💰" },
          ].map((agent) => (
            <div
              key={agent.name}
              className="bg-white/10 rounded-lg px-3 py-2 text-xs text-center border border-white/20"
            >
              <div className="text-lg">{agent.emoji}</div>
              <div className="font-medium mt-1">{agent.name}</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
                <span className="text-green-200 text-xs">Active</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      {loading ? (
        <div className="text-center text-gray-400 py-12">Loading market data…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <KPICard
              title="Avg Cotton Price"
              value={`₹${avgCotton.toLocaleString()}`}
              subtitle="Per quintal · Today"
              icon={TrendingUp}
              color="bg-green-600"
            />
            <KPICard
              title="Avg Groundnut Price"
              value={`₹${avgGroundnut.toLocaleString()}`}
              subtitle="Per quintal · Today"
              icon={Wheat}
              color="bg-amber-500"
            />
            <KPICard
              title="Active Buyers"
              value="48"
              subtitle="Verified · Gujarat"
              icon={Users}
              color="bg-blue-600"
            />
            <KPICard
              title="Direct Sales Saved"
              value="₹18,200"
              subtitle="Avg middlemen cost avoided"
              icon={IndianRupee}
              color="bg-purple-600"
            />
          </div>

          {/* Live Prices Table */}
          <div className="bg-white rounded-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <Activity size={18} className="text-green-600" />
              <h3 className="font-semibold text-gray-900">Live Mandi Prices – Gujarat</h3>
              <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                Updated: Aug 20, 2025
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Commodity</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">District</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Price (₹/qtl)</th>
                    <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase">Arrivals (qtl)</th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {latest.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium capitalize text-gray-900">
                        {p.commodity === "cotton" ? "🌿" : "🥜"} {p.commodity}
                      </td>
                      <td className="px-5 py-3 text-gray-700">{p.district}</td>
                      <td className="px-5 py-3 text-right font-semibold text-green-700">
                        ₹{p.price.toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-right text-gray-600">
                        {p.arrivals_quintals.toLocaleString()}
                      </td>
                      <td className="px-5 py-3">
                        {p.price > 6400 ? (
                          <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                            <TrendingUp size={12} /> Rising
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-red-500 text-xs font-medium">
                            <TrendingDown size={12} /> Falling
                          </span>
                        )}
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
