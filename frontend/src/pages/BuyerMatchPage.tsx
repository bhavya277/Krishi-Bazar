import { useState } from "react";
import { getBuyerMatch } from "../services/api";
import { Users, Phone, Mail, Star, CheckCircle, AlertCircle } from "lucide-react";

const DISTRICTS = ["Rajkot", "Gondal", "Morbi", "Junagadh", "Amreli", "Surendranagar"];

export default function BuyerMatchPage() {
  const [form, setForm] = useState({
    farmer_id: "F001",
    commodity: "cotton",
    grade: "A",
    quantity_quintals: 50,
    district: "Rajkot",
    preferred_payment: "immediate",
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
      const data = await getBuyerMatch(form);
      setResult(data);
    } catch {
      setError("Failed to find buyers. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="text-blue-600" size={26} />
          Direct Buyer-Farmer Matching Agent
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          AI matches verified buyers based on your commodity grade, quantity, and payment preference
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: "Farmer ID / Mobile", key: "farmer_id", type: "text" },
            { label: "Quantity (quintals)", key: "quantity_quintals", type: "number" },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type={type}
                value={form[key as keyof typeof form]}
                onChange={(e) =>
                  handleChange(key, type === "number" ? Number(e.target.value) : e.target.value)
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          ))}

          {[
            {
              label: "Commodity",
              key: "commodity",
              options: ["cotton", "groundnut"],
            },
            { label: "Grade", key: "grade", options: ["A", "B", "C"] },
            {
              label: "Payment Preference",
              key: "preferred_payment",
              options: ["immediate", "7_days", "30_days"],
            },
            { label: "District", key: "district", options: DISTRICTS },
          ].map(({ label, key, options }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <select
                value={form[key as keyof typeof form]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Matching with IBM Granite AI…" : "Find Matched Buyers"}
        </button>
        {error && (
          <p className="mt-3 text-red-600 text-sm flex items-center gap-1">
            <AlertCircle size={14} /> {error}
          </p>
        )}
      </div>

      {result && (
        <div>
          <p className="text-sm text-gray-500 mb-4">
            Found <strong>{result.total_matched || result.matches?.length}</strong> matched buyers
          </p>

          {result.ai_recommendation && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-blue-800 text-sm font-medium">🤖 AI Recommendation</p>
              <p className="text-blue-700 text-sm mt-1">{result.ai_recommendation}</p>
            </div>
          )}

          <div className="space-y-3">
            {(result.matches || []).map((buyer: any, i: number) => (
              <div
                key={buyer.buyer_id || i}
                className="bg-white rounded-xl border border-gray-200 p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{buyer.name}</h3>
                      {buyer.verified && (
                        <CheckCircle size={16} className="text-green-500" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      📍 {buyer.location || buyer.district}
                      {buyer.distance_km && ` · ${buyer.distance_km} km away`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-green-700">
                      ₹{(buyer.offered_price || buyer.min_quantity_quintals)?.toLocaleString()}
                      {buyer.offered_price && "/qtl"}
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-1">
                      <Star size={12} className="text-amber-500 fill-amber-500" />
                      <span className="text-xs text-gray-600">{buyer.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                  {buyer.contact && (
                    <span className="flex items-center gap-1">
                      <Phone size={12} /> {buyer.contact}
                    </span>
                  )}
                  {buyer.email && (
                    <span className="flex items-center gap-1">
                      <Mail size={12} /> {buyer.email}
                    </span>
                  )}
                  {buyer.payment_terms && (
                    <span className="bg-gray-100 px-2 py-0.5 rounded-full capitalize">
                      💳 {buyer.payment_terms?.join?.(", ") ?? buyer.payment_terms}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
