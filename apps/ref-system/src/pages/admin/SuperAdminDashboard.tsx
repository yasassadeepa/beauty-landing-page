import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatLKR } from "@kiyona/shared-types";
import { adminApi } from "../../lib/api";
import { Layout, NavItem } from "../../components/Layout";
import { ReferralTreeExplorer } from "../../components/ReferralTreeExplorer";
import { LeaderboardView } from "../../components/LeaderboardView";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Building2,
  Check,
  Copy,
  GitBranch,
  Globe,
  KeyRound,
  Receipt,
  ScrollText,
  ShieldCheck,
  TrendingUp,
  Trophy,
} from "lucide-react";

type Tab = "analytics" | "tenants" | "tree" | "leaderboard" | "ledger" | "audit";

export const SuperAdminDashboard: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("analytics");
  const [shareEdits, setShareEdits] = useState<Record<string, string>>({});
  const [domainEdits, setDomainEdits] = useState<Record<string, string>>({});
  const [copiedKey, setCopiedKey] = useState("");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerStatus, setLedgerStatus] = useState("ALL");
  const [auditSearch, setAuditSearch] = useState("");
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [lbPeriod, setLbPeriod] = useState("all");

  const [newTenant, setNewTenant] = useState({
    siteId: "",
    name: "",
    domain: "",
    platformProfitSharePct: "10.00",
  });

  const { data: analytics } = useQuery({ queryKey: ["admin-analytics"], queryFn: adminApi.analytics });
  const { data: tenantsData } = useQuery({ queryKey: ["admin-tenants"], queryFn: adminApi.tenants });
  const { data: ledgerData } = useQuery({ queryKey: ["admin-ledger"], queryFn: adminApi.revenueLedger });
  const { data: auditData } = useQuery({ queryKey: ["admin-audit"], queryFn: adminApi.auditLogs });
  const { data: treeData, isLoading: treeLoading } = useQuery({
    queryKey: ["admin-referral-tree", selectedTenantId],
    queryFn: () => adminApi.referralTree(selectedTenantId || undefined),
  });
  const { data: lbData, isLoading: lbLoading } = useQuery({
    queryKey: ["admin-leaderboard", lbPeriod, selectedTenantId],
    queryFn: () => adminApi.leaderboard(lbPeriod, selectedTenantId || undefined),
  });

  const createTenantMut = useMutation({
    mutationFn: adminApi.createTenant,
    onSuccess: () => {
      setNewTenant({ siteId: "", name: "", domain: "", platformProfitSharePct: "10.00" });
      qc.invalidateQueries({ queryKey: ["admin-tenants"] });
      qc.invalidateQueries({ queryKey: ["admin-analytics"] });
    },
  });

  const updateShareMut = useMutation({
    mutationFn: ({ id, pct }: { id: string; pct: string }) => adminApi.updateProfitShare(id, pct),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tenants"] });
      qc.invalidateQueries({ queryKey: ["admin-audit"] });
    },
  });

  const updateDomainMut = useMutation({
    mutationFn: ({ id, domain }: { id: string; domain: string }) => adminApi.updateTenant(id, { domain }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tenants"] });
      qc.invalidateQueries({ queryKey: ["admin-audit"] });
    },
  });

  const rotateKeysMut = useMutation({
    mutationFn: (id: string) => adminApi.rotateKeys(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-tenants"] });
      qc.invalidateQueries({ queryKey: ["admin-audit"] });
    },
  });

  const summary = analytics?.summary || {};
  const tenants: any[] = tenantsData?.tenants || [];
  const orders: any[] = ledgerData?.orders || [];
  const logs: any[] = auditData?.logs || [];

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (ledgerStatus !== "ALL" && o.status !== ledgerStatus) return false;
      if (ledgerSearch && !`${o.orderNumber} ${o.referredByCode}`.toLowerCase().includes(ledgerSearch.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [orders, ledgerStatus, ledgerSearch]);

  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      if (auditSearch && !`${l.action} ${l.actorRole} ${l.details}`.toLowerCase().includes(auditSearch.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [logs, auditSearch]);

  const tenantChartData = useMemo(() => {
    return tenants.map((t) => {
      const tenantOrders = orders.filter((o) => o.tenantId === t.id && o.status !== "ORDER_CANCELLED" && o.status !== "RETURNED");
      const brandGross = tenantOrders.reduce((s, o) => s + Number(o.brandGrossProfit || 0), 0);
      const superShare = tenantOrders.reduce((s, o) => s + Number(o.superAdminShare || 0), 0);
      return {
        site: t.siteId,
        brandGross,
        superShare,
      };
    });
  }, [tenants, orders]);

  const clearancePieData = [
    { name: "Cleared Earnings", value: Number(summary.superAdminCleared || 0) },
    { name: "Pending COD", value: Number(summary.superAdminPending || 0) },
  ].filter((d) => d.value > 0);

  const navItems: NavItem[] = [
    { id: "analytics", label: "Platform Analytics", icon: Activity },
    { id: "tenants", label: "Connected Sites", icon: Building2, badge: tenants.length },
    { id: "tree", label: "Referral Tree", icon: GitBranch },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
    { id: "ledger", label: "Earnings Ledger", icon: Receipt, badge: orders.length },
    { id: "audit", label: "Audit Trail", icon: ScrollText, badge: logs.length },
  ];

  const copyText = async (val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(val);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  return (
    <Layout
      title="Super Admin Console"
      subtitle="Multi-Tenant Governance, Platform Profit-Share & Global Analytics"
      navItems={navItems}
      activeTab={tab}
      onTabChange={(t) => setTab(t as Tab)}
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">Cross-Site GMV</CardDescription>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(summary.totalGmv)}</div>
            <div className="mt-1.5 text-[11px] text-slate-500">
              {summary.totalOrders || 0} orders across {analytics?.activeTenants || 0} active tenants
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">Total Brand Gross Profits</CardDescription>
            <Building2 className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(summary.totalBrandGrossProfit)}</div>
            <div className="mt-1.5 text-[11px] text-slate-500">Base for platform profit-share</div>
          </CardContent>
        </Card>

        <Card className="bg-purple-900 text-white border-purple-900">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px] text-purple-200">
              Super Admin Cleared
            </CardDescription>
            <ShieldCheck className="w-4 h-4 text-purple-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatLKR(summary.superAdminCleared)}</div>
            <div className="mt-1.5 text-[11px] text-purple-200/80">
              Pending COD: {formatLKR(summary.superAdminPending)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">Ecosystem Distributors</CardDescription>
            <Globe className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{analytics?.activeDistributors || 0}</div>
            <div className="mt-1.5 text-[11px] text-slate-500">
              Total commissions: {formatLKR(summary.totalDistCommissions)}
            </div>
          </CardContent>
        </Card>
      </div>

      {tab === "analytics" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Brand Gross Profit vs. Super Admin Share by Tenant</CardTitle>
              <CardDescription>Real-time multi-tenant revenue comparison</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tenantChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="site" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip formatter={(v: any) => formatLKR(v)} />
                  <Bar dataKey="brandGross" name="Brand Gross Profit" fill="#243f2a" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="superShare" name="Super Admin Share" fill="#581c87" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Platform Earnings Clearance</CardTitle>
              <CardDescription>Cleared vs. Pending COD platform share</CardDescription>
            </CardHeader>
            <CardContent className="h-80 flex items-center justify-center">
              {clearancePieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={clearancePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4}>
                      <Cell fill="#581c87" />
                      <Cell fill="#f59e0b" />
                    </Pie>
                    <Tooltip formatter={(v: any) => formatLKR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-slate-400">No platform earnings recorded yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "tenants" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Connected E-Commerce Tenants</CardTitle>
              <CardDescription>Configure per-tenant Super Admin profit-share % and manage API keys</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {tenants.map((t) => (
                <div key={t.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-purple-700" />
                      <span className="font-bold text-sm text-slate-900">{t.name}</span>
                      <Badge variant="success">{t.status}</Badge>
                    </div>
                    <div className="text-xs text-slate-500 font-mono flex flex-wrap items-center gap-2">
                      <span>site_id: {t.siteId}</span>
                      <span>•</span>
                      <span>domain: {t.domain}</span>
                      <span>•</span>
                      <button
                        onClick={() => copyText(t.publicApiKey)}
                        className="inline-flex items-center gap-1 text-purple-800 hover:underline cursor-pointer"
                      >
                        {copiedKey === t.publicApiKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {t.publicApiKey}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">Domain:</span>
                    <Input
                      type="text"
                      placeholder="https://kiyona.yourdomain.com"
                      value={domainEdits[t.id] ?? t.domain}
                      onChange={(e) => setDomainEdits((p) => ({ ...p, [t.id]: e.target.value }))}
                      className="w-48"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateDomainMut.mutate({ id: t.id, domain: domainEdits[t.id] ?? t.domain })}
                    >
                      Save Domain
                    </Button>
                    <span className="text-xs font-semibold text-slate-600">Share %:</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={shareEdits[t.id] ?? t.platformProfitSharePct}
                      onChange={(e) => setShareEdits((p) => ({ ...p, [t.id]: e.target.value }))}
                      className="w-20"
                    />
                    <Button
                      variant="purple"
                      size="sm"
                      onClick={() => updateShareMut.mutate({ id: t.id, pct: shareEdits[t.id] ?? t.platformProfitSharePct })}
                    >
                      Save %
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => rotateKeysMut.mutate(t.id)}>
                      <KeyRound className="w-3.5 h-3.5" />
                      Rotate Keys
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Onboard New E-Commerce Storefront</CardTitle>
              <CardDescription>Provision a new tenant with isolated catalog, distributors, and API keys</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createTenantMut.mutate(newTenant);
                }}
                className="grid sm:grid-cols-5 gap-3"
              >
                <Input
                  required
                  placeholder="Site ID (e.g. glow-lk)"
                  value={newTenant.siteId}
                  onChange={(e) => setNewTenant((p) => ({ ...p, siteId: e.target.value }))}
                />
                <Input
                  required
                  placeholder="Brand Name"
                  value={newTenant.name}
                  onChange={(e) => setNewTenant((p) => ({ ...p, name: e.target.value }))}
                />
                <Input
                  placeholder="Domain (e.g. shop.glow.lk)"
                  value={newTenant.domain}
                  onChange={(e) => setNewTenant((p) => ({ ...p, domain: e.target.value }))}
                />
                <Input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Profit Share %"
                  value={newTenant.platformProfitSharePct}
                  onChange={(e) => setNewTenant((p) => ({ ...p, platformProfitSharePct: e.target.value }))}
                />
                <Button type="submit" variant="purple" disabled={createTenantMut.isPending}>
                  {createTenantMut.isPending ? "Creating..." : "Onboard Site"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "tree" && (
        <ReferralTreeExplorer
          nodes={treeData?.nodes || []}
          isLoading={treeLoading}
          title="Ecosystem Referral Tree"
          description="Inspect any connected site's distributor hierarchy, business value, and commissions"
          headerExtra={
            <Select value={selectedTenantId} onChange={(e) => setSelectedTenantId(e.target.value)}>
              <option value="">Default Site (First Tenant)</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.siteId})</option>
              ))}
            </Select>
          }
        />
      )}

      {tab === "leaderboard" && (
        <LeaderboardView
          entries={lbData?.entries || []}
          period={lbPeriod}
          onPeriodChange={setLbPeriod}
          isLoading={lbLoading}
          headerExtra={
            <Select value={selectedTenantId} onChange={(e) => setSelectedTenantId(e.target.value)}>
              <option value="">All Connected Sites</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>{t.name} ({t.siteId})</option>
              ))}
            </Select>
          }
        />
      )}

      {tab === "ledger" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Super Admin Profit-Share Ledger</CardTitle>
                <CardDescription>Itemized per-order platform fee calculations across all tenants</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Input
                  placeholder="Search order #..."
                  value={ledgerSearch}
                  onChange={(e) => setLedgerSearch(e.target.value)}
                  className="w-44"
                />
                <Select value={ledgerStatus} onChange={(e) => setLedgerStatus(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="ORDER_PLACED">ORDER_PLACED</option>
                  <option value="ORDER_DELIVERED_PAID">ORDER_DELIVERED_PAID</option>
                  <option value="ORDER_CANCELLED">ORDER_CANCELLED</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Brand Gross Profit</TableHead>
                  <TableHead>Applied Share %</TableHead>
                  <TableHead>Super Admin Share</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono font-semibold">{o.orderNumber}</TableCell>
                    <TableCell>{formatLKR(o.brandGrossProfit)}</TableCell>
                    <TableCell>{o.platformProfitSharePctSnapshot}%</TableCell>
                    <TableCell className="font-bold text-purple-800">{formatLKR(o.superAdminShare)}</TableCell>
                    <TableCell><Badge variant="outline">{o.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "audit" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Immutable Audit Logs</CardTitle>
                <CardDescription>System-wide governance events, profit-share edits, and key rotations</CardDescription>
              </div>
              <Input
                placeholder="Filter actions or details..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className="w-56"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {filteredLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between gap-4">
                <div>
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <Badge variant="purple" className="ml-2">{log.actorRole}</Badge>
                  <div className="font-mono text-[11px] text-slate-600 mt-1">{log.details}</div>
                </div>
                <div className="text-slate-400 shrink-0">{new Date(log.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </Layout>
  );
};
