import { useState } from "react";
import { getQualityGrade } from "../services/api";
import { Star, AlertCircle, CheckCircle } from "lucide-react";

const DISTRICTS = ["Rajkot", "Gondal", "Morbi", "Junagadh", "Amreli", "Surendranagar"];

export default function QualityGradingPage() {
  const [form, setForm] = useState({
    commodity: "cotton",
    moisture_percent: 8.5,
    impurity_percent: 1.2,
    oil_content_percent: "",
    staple_length_mm: "",
    appearance: "good",
    district: "Rajkot",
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
      const payload: any = {
        ...form,
        moisture_percent: Number(form.moisture_percent),
        impurity_percent: Number(form.impurity_percent),
      };
      if (form.oil_content_percent) payload.oil_content_percent = Number(form.oil_content_percent);
      else delete payload.oil_content_percent;
      if (form.staple_length_mm) payload.staple_length_mm = Number(form.staple_length_mm);
      else delete payload.staple_length_mm;
      const data = await getQualityGrade(payload);
      setResult(data);
    } catch {
      setError("Failed to get quality grade. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const gradeColors: Record<string, string> = {
    A: "bg-green-100 text-green-800 border-green-300",
    B: "bg-amber-100 text-amber-800 border-amber-300",
    C: "bg-red-100 text-red-800 border-red-300",
  };

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Star className="text-yellow-500" size={26} />
          Quality Grading Assistance Agent
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          AGMARK/FCI-aligned AI grading of cotton and groundnut samples with price impact analysis
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Commodity</label>
            <select value={form.commodity} onChange={(e) => handleChange("commodity", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none">
              <option value="cotton">🌿 Cotton</option>
              <option value="groundnut">🥜 Groundnut</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
            <select value={form.district} onChange={(e) => handleChange("district", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none">
              {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moisture Content (%)</label>
            <input type="number" step="0.1" value={form.moisture_percent}
              onChange={(e) => handleChange("moisture_percent", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Impurity (%)</label>
            <input type="number" step="0.1" value={form.impurity_percent}
              onChange={(e) => handleChange("impurity_percent", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none" />
          </div>
          {form.commodity === "groundnut" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Oil Content (%)</label>
              <input type="number" step="0.1" value={form.oil_content_percent} placeholder="e.g. 48"
                onChange={(e) => handleChange("oil_content_percent", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none" />
            </div>
          )}
          {form.commodity === "cotton" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Staple Length (mm)</label>
              <input type="number" step="0.5" value={form.staple_length_mm} placeholder="e.g. 28"
                onChange={(e) => handleChange("staple_length_mm", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Visual Appearance</label>
            <select value={form.appearance} onChange={(e) => handleChange("appearance", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 outline-none">
              {["excellent", "good", "average", "poor"].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <button onClick={handleSubmit} disabled={loading}
          className="mt-4 bg-yellow-500 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-yellow-600 disabled:opacity-50 transition-colors">
          {loading ? "Grading with IBM Granite AI…" : "Analyze & Grade Sample"}
        </button>
        {error && <p className="mt-3 text-red-600 text-sm flex items-center gap-1"><AlertCircle size={14} /> {error}</p>}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className={`text-3xl font-black border-2 rounded-xl px-5 py-2 ${gradeColors[result.recommended_grade] || "bg-gray-100 text-gray-800"}`}>
                Grade {result.recommended_grade}
              </div>
              <div>
                <p className="text-2xl font-bold text-green-700">
                  ₹{result.estimated_price_per_quintal?.toLocaleString()}/qtl
                </p>
                {result.price_premium_over_grade_b !== undefined && (
                  <p className="text-sm text-gray-500">
                    +₹{result.price_premium_over_grade_b} premium over Grade B
                  </p>
                )}
              </div>
              <div className="ml-auto text-center">
                <p className="text-3xl font-bold text-blue-700">{result.quality_score}</p>
                <p className="text-xs text-gray-400">Quality Score</p>
              </div>
              {result.certification_eligible && (
                <span className="flex items-center gap-1 bg-green-50 border border-green-200 text-green-700 text-xs px-2 py-1 rounded-full">
                  <CheckCircle size={12} /> AGMARK Eligible
                </span>
              )}
            </div>

            {result.parameter_analysis && (
              <div className="grid grid-cols-3 gap-3 mt-4">
                {Object.entries(result.parameter_analysis).map(([key, val]: [string, any]) => (
                  <div key={key} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs font-semibold text-gray-500 capitalize">{key.replace("_", " ")}</p>
                    <p className="text-sm font-medium text-gray-900 mt-1">{val.value}</p>
                    <span className={`text-xs ${val.impact === "positive" ? "text-green-600" : val.impact === "negative" ? "text-red-600" : "text-gray-500"}`}>
                      {val.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {result.improvement_suggestions?.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="font-semibold text-blue-900 text-sm mb-2">💡 Improvement Suggestions</p>
              <ul className="space-y-1">
                {result.improvement_suggestions.map((s: string, i: number) => (
                  <li key={i} className="text-blue-800 text-sm">• {s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
