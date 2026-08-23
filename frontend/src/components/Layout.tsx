import { Outlet, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  Warehouse,
  Star,
  IndianRupee,
  BarChart3,
  Leaf,
} from "lucide-react";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/prices", icon: BarChart3, label: "Live Mandi Prices" },
  { to: "/price-forecast", icon: TrendingUp, label: "Price Forecast" },
  { to: "/buyer-match", icon: Users, label: "Find Buyers" },
  { to: "/storage-advisor", icon: Warehouse, label: "Storage Advisor" },
  { to: "/quality-grading", icon: Star, label: "Quality Grading" },
  { to: "/income", icon: IndianRupee, label: "Income Dashboard" },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-green-800 text-white flex flex-col flex-shrink-0">
        {/* Brand */}
        <div className="px-6 py-5 border-b border-green-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center">
              <Leaf size={20} className="text-green-900" />
            </div>
            <div>
              <p className="font-bold text-lg leading-none">Krishi Bazaar</p>
              <p className="text-green-300 text-xs mt-0.5">AI Market Platform</p>
            </div>
          </div>
        </div>

        {/* IBM Granite badge */}
        <div className="mx-4 mt-4 px-3 py-2 bg-green-700/60 rounded-lg text-xs text-green-200 border border-green-600">
          <span className="font-semibold text-amber-300">⚡ IBM Granite LLM</span>
          <br />Powered by watsonx.ai
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-amber-400 text-green-900 font-semibold"
                    : "text-green-100 hover:bg-green-700"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-green-700 text-green-400 text-xs">
          Gujarat Cotton & Groundnut<br />Market Linkage Platform v1.0
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 bg-gray-50 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
