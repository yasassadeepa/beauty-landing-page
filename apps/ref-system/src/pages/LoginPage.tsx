import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShieldCheck, Store, Users, ArrowRight } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin",
    email: "superadmin@refsystem.io",
    pass: "Admin@123",
    icon: ShieldCheck,
    desc: "Multi-tenant governance & platform profit-share",
  },
  {
    label: "Kiyona Brand Admin",
    email: "brand@kiyona.lk",
    pass: "Brand@123",
    icon: Store,
    desc: "Products, 6-layer plans, COD approvals & payouts",
  },
  {
    label: "Demo Distributor",
    email: "distributor@kiyona.lk",
    pass: "Dist@123",
    icon: Users,
    desc: "Referral link, L1-L6 tree, wallet & withdrawals",
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e?: React.FormEvent, overrideEmail?: string, overridePass?: string) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(overrideEmail ?? email, overridePass ?? password);
      if (u.role === "SUPER_ADMIN") navigate("/admin");
      else if (u.role === "SITE_OWNER") navigate("/site");
      else navigate("/distributor");
    } catch (err: any) {
      setError(err?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#17281b] via-[#243f2a] to-[#0f1c12] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-8 md:p-10 flex flex-col justify-between bg-[#f7faf4] border-r border-slate-200">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#243f2a]/10 text-[#243f2a] text-xs font-semibold tracking-wider uppercase">
              RefSystem Platform
            </span>
            <h1 className="mt-4 text-3xl font-bold text-[#1a2f1f] tracking-tight">
              Multi-Tenant Referral &amp; Profit-Split Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in to access your Distributor Network, Brand Admin Console, or Super Admin Governance Dashboard.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quick Demo Access
            </p>
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleLogin(undefined, acc.email, acc.pass)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white hover:border-[#243f2a] hover:bg-[#e6eee2]/40 transition text-left cursor-pointer"
                >
                  <div className="p-2 rounded-lg bg-[#243f2a]/10 text-[#243f2a]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900">{acc.label}</div>
                    <div className="text-xs text-slate-500 truncate">{acc.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-8 md:p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-slate-900">Sign In</h2>
          <p className="text-sm text-slate-500 mt-1">
            Enter your account credentials below
          </p>

          <form onSubmit={(e) => handleLogin(e)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@kiyona.lk"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 focus:border-[#243f2a] focus:ring-2 focus:ring-[#243f2a]/20 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 focus:border-[#243f2a] focus:ring-2 focus:ring-[#243f2a]/20 outline-none text-sm"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl bg-[#243f2a] hover:bg-[#1a2f1f] text-white font-semibold text-sm transition cursor-pointer disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

