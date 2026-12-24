import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePwaInstall } from "../context/PwaInstallContext";
import { Download, LogOut, Menu, ShieldCheck, Store, Users, X } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface LayoutProps {
  title: string;
  subtitle: string;
  navItems?: NavItem[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  title,
  subtitle,
  navItems = [],
  activeTab,
  onTabChange,
  headerActions,
  children,
}) => {
  const { user, logout } = useAuth();
  const { isInstalled, installOrShowInstructions } = usePwaInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roleMeta =
    user?.role === "SUPER_ADMIN"
      ? { label: "Super Admin", icon: ShieldCheck, variant: "purple" as const, accent: "bg-purple-900 text-white" }
      : user?.role === "SITE_OWNER"
      ? { label: "Brand Admin", icon: Store, variant: "success" as const, accent: "bg-[#243f2a] text-white" }
      : { label: "Distributor", icon: Users, variant: "warning" as const, accent: "bg-[#243f2a] text-white" };

  const RoleIcon = roleMeta.icon;

  return (
    <div className="min-h-screen bg-slate-50/80 flex">
      {/* Desktop Sidebar */}
      {navItems.length > 0 && (
        <aside className="hidden lg:flex sticky top-0 h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white overflow-y-auto">
          <div className="h-16 px-5 border-b border-slate-200 flex items-center gap-3">
            <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-xs", roleMeta.accent)}>
              RS
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">RefSystem</div>
              <div className="text-[11px] text-slate-500 truncate">Analytics &amp; Ledger</div>
            </div>
          </div>

          <div className="p-3 flex-1 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange?.(item.id)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                    isActive
                      ? "bg-slate-100 text-slate-950 font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={cn("w-4 h-4", isActive ? "text-slate-900" : "text-slate-400")} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full bg-slate-200/80 text-[10px] font-semibold text-slate-700">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                {user?.fullName?.slice(0, 2).toUpperCase() || "US"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 truncate">{user?.fullName}</div>
                <div className="text-[11px] text-slate-500 truncate">{user?.email}</div>
              </div>
            </div>
            {!isInstalled && (
              <Button
                variant="outline"
                size="sm"
                onClick={installOrShowInstructions}
                className="w-full justify-center text-[#243f2a] border-[#243f2a]/25 hover:bg-[#243f2a]/5"
              >
                <Download className="w-3.5 h-3.5" />
                Install App
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={logout} className="w-full justify-center">
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && navItems.length > 0 && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/40" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900">RefSystem</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 rounded-lg text-slate-500">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange?.(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium cursor-pointer",
                      isActive ? "bg-slate-100 text-slate-950 font-semibold" : "text-slate-600"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {navItems.length > 0 && (
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">{title}</h1>
                <Badge variant={roleMeta.variant} className="hidden sm:inline-flex gap-1">
                  <RoleIcon className="w-3 h-3" />
                  {roleMeta.label}
                </Badge>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {headerActions}
            {!isInstalled && (
              <Button
                variant="outline"
                size="sm"
                onClick={installOrShowInstructions}
                className="lg:hidden text-[#243f2a] border-[#243f2a]/25"
                title="Install RefSystem App"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install</span>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={logout} className="lg:hidden">
              <LogOut className="w-3.5 h-3.5" />
            </Button>
          </div>
        </header>

        <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
          {children}
        </main>
      </div>
    </div>
  );
};
