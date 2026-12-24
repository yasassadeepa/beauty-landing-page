import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePwaInstall } from "../context/PwaInstallContext";
import { Download, Lock, ShieldCheck, Store, Users } from "lucide-react";

export const LoginPage: React.FC = () => {
  const { login, logout } = useAuth();
  const { isInstalled, installOrShowInstructions } = usePwaInstall();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(email, password);
      if (u.role === "SUPER_ADMIN") navigate("/admin");
      else if (u.role === "SITE_OWNER") navigate("/site");
      else if (u.role === "DISTRIBUTOR") navigate("/distributor");
      else {
        logout();
        setError("This account does not have access to the distributor portal. Contact your administrator.");
      }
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
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block px-3 py-1 rounded-full bg-[#243f2a]/10 text-[#243f2a] text-xs font-semibold tracking-wider uppercase">
                RefSystem Platform
              </span>
              {!isInstalled && (
                <button
                  type="button"
                  onClick={installOrShowInstructions}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#243f2a] hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Install App
                </button>
              )}
            </div>
            <h1 className="mt-4 text-3xl font-bold text-[#1a2f1f] tracking-tight">
              Multi-Tenant Referral &amp; Profit-Split Portal
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with your assigned credentials to access your role-authorized workspace.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-white">
              <div className="p-2 rounded-lg bg-[#243f2a]/10 text-[#243f2a]">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Distributor Portal</div>
                <div className="text-[11px] text-slate-500">Referral links, L1–L6 tree, leaderboard &amp; payouts</div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-white">
              <div className="p-2 rounded-lg bg-[#243f2a]/10 text-[#243f2a]">
                <Store className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Brand Admin Console</div>
                <div className="text-[11px] text-slate-500">COD approvals, commission plans &amp; profit analytics</div>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-white">
              <div className="p-2 rounded-lg bg-[#243f2a]/10 text-[#243f2a]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">Role-Based Access Control</div>
                <div className="text-[11px] text-slate-500">Strict JWT &amp; RBAC isolation per account role</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 md:p-10 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-[#243f2a] mb-2">
            <Lock className="w-4 h-4" />
            <span className="text-xs font-semibold uppercase tracking-wider">Secure Sign In</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="text-sm text-slate-500 mt-1">
            Enter your email and password to continue
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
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
