import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatLKR } from "@kiyona/shared-types";
import { distributorApi } from "../../lib/api";
import { Layout, NavItem } from "../../components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Select } from "../../components/ui/select";
import { Progress } from "../../components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/table";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Check,
  Copy,
  GitBranch,
  LayoutDashboard,
  Link2,
  Network,
  Search,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

type Tab = "overview" | "tree" | "ledger" | "orders" | "payouts";

const PRODUCT_OPTIONS = [
  { sku: "", label: "Storefront Home (All Products)" },
  { sku: "kiyoni-face-cream", label: "Kiyoni Face Cream" },
  { sku: "kiyoni-body-lotion", label: "Kiyoni Body Lotion" },
  { sku: "kiyoni-hair-serum", label: "Kiyoni Hair Serum" },
  { sku: "aarya-joint-pain-oil", label: "Aarya Joint Pain Oil" },
  { sku: "aarya-headache-oil", label: "Aarya Headache Oil" },
  { sku: "aarya-catarrh-oil", label: "Aarya Catarrh Oil" },
];

export const DistributorDashboard: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [copied, setCopied] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [layerFilter, setLayerFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [payoutForm, setPayoutForm] = useState({
    amount: "",
    bankName: "",
    bankAccountNumber: "",
    bankAccountHolder: "",
  });
  const [payoutMsg, setPayoutMsg] = useState("");

  const { data: dash, isLoading } = useQuery({
    queryKey: ["dist-dashboard"],
    queryFn: distributorApi.dashboard,
  });
  const { data: treeData } = useQuery({
    queryKey: ["dist-tree"],
    queryFn: distributorApi.tree,
  });
  const { data: commData } = useQuery({
    queryKey: ["dist-commissions"],
    queryFn: distributorApi.commissions,
  });
  const { data: ordersData } = useQuery({
    queryKey: ["dist-orders"],
    queryFn: distributorApi.orders,
  });
  const { data: payoutsData } = useQuery({
    queryKey: ["dist-payouts"],
    queryFn: distributorApi.payouts,
  });

  const payoutMutation = useMutation({
    mutationFn: distributorApi.requestPayout,
    onSuccess: () => {
      setPayoutMsg("Withdrawal request submitted successfully.");
      setPayoutForm({ amount: "", bankName: "", bankAccountNumber: "", bankAccountHolder: "" });
      qc.invalidateQueries({ queryKey: ["dist-dashboard"] });
      qc.invalidateQueries({ queryKey: ["dist-payouts"] });
    },
    onError: (err: any) => setPayoutMsg(err?.message || "Failed to submit payout request"),
  });

  const entries: any[] = commData?.entries || [];
  const orders: any[] = ordersData?.orders || [];
  const downline: any[] = treeData?.downline || [];
  const payouts: any[] = payoutsData?.payouts || [];

  // Analytics derivations
  const layerChartData = useMemo(() => {
    const sums: Record<number, { layer: string; earned: number; count: number }> = {
      1: { layer: "L1 (33%)", earned: 0, count: 0 },
      2: { layer: "L2 (7%)", earned: 0, count: 0 },
      3: { layer: "L3 (4%)", earned: 0, count: 0 },
      4: { layer: "L4 (3%)", earned: 0, count: 0 },
      5: { layer: "L5 (1.5%)", earned: 0, count: 0 },
      6: { layer: "L6 (1%)", earned: 0, count: 0 },
    };
    entries.forEach((e) => {
      if (e.status !== "VOIDED" && e.entryType === "COMMISSION_CREDIT" && sums[e.layer]) {
        sums[e.layer].earned += Number(e.amount || 0);
        sums[e.layer].count += 1;
      }
    });
    return Object.values(sums);
  }, [entries]);

  const dailyTrendData = useMemo(() => {
    const byDate: Record<string, { date: string; commissions: number; sales: number }> = {};
    orders.forEach((o) => {
      const d = new Date(o.placedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!byDate[d]) byDate[d] = { date: d, commissions: 0, sales: 0 };
      if (o.status !== "ORDER_CANCELLED" && o.status !== "RETURNED") {
        byDate[d].sales += Number(o.totalMarketRevenue || 0);
      }
    });
    entries.forEach((e) => {
      const d = new Date(e.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (!byDate[d]) byDate[d] = { date: d, commissions: 0, sales: 0 };
      if (e.status !== "VOIDED" && e.entryType === "COMMISSION_CREDIT") {
        byDate[d].commissions += Number(e.amount || 0);
      }
    });
    const list = Object.values(byDate);
    return list.length > 0 ? list.slice(-10) : [{ date: "Today", commissions: 0, sales: 0 }];
  }, [orders, entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (layerFilter !== "ALL" && String(e.layer) !== layerFilter) return false;
      if (statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (searchQuery && !`${e.description}`.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [entries, layerFilter, statusFilter, searchQuery]);

  const filteredDownline = useMemo(() => {
    return downline.filter((n) => {
      if (layerFilter !== "ALL" && String(n.layer) !== layerFilter) return false;
      if (
        searchQuery &&
        !`${n.distributorCode} ${n.fullName} ${n.email}`.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [downline, layerFilter, searchQuery]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (
        searchQuery &&
        !`${o.orderNumber} ${o.customerName} ${o.referredByCode}`.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  const navItems: NavItem[] = [
    { id: "overview", label: "Analytics Overview", icon: LayoutDashboard },
    { id: "tree", label: "Downline Network", icon: GitBranch, badge: downline.length },
    { id: "ledger", label: "Commission Ledger", icon: Network, badge: entries.length },
    { id: "orders", label: "Attributed Orders", icon: ShoppingBag, badge: orders.length },
    { id: "payouts", label: "Wallet & Payouts", icon: Wallet },
  ];

  const copyLink = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <Layout title="Distributor Analytics" subtitle="Loading your network..." navItems={navItems} activeTab={tab} onTabChange={(t) => setTab(t as Tab)}>
        <div className="p-12 text-center text-slate-500 text-sm">Loading distributor analytics...</div>
      </Layout>
    );
  }

  const wallet = dash?.wallet || {};
  const dist = dash?.distributor || {};
  const baseReferralLink = dash?.referralLink || `http://localhost:5173/?ref=${dist.distributorCode}`;
  const deepLink = selectedProduct
    ? `${baseReferralLink}&product=${encodeURIComponent(selectedProduct)}`
    : baseReferralLink;

  const clearedRatio =
    Number(wallet.clearedTotal || 0) + Number(wallet.pendingCommissions || 0) > 0
      ? (Number(wallet.clearedTotal || 0) /
          (Number(wallet.clearedTotal || 0) + Number(wallet.pendingCommissions || 0))) *
        100
      : 0;

  return (
    <Layout
      title={`Distributor Console — ${dist.distributorCode || ""}`}
      subtitle={`${dash?.tenant?.name || "Kiyona"} • KYC: ${dist.kycStatus || "PENDING"}`}
      navItems={navItems}
      activeTab={tab}
      onTabChange={(t) => setTab(t as Tab)}
      headerActions={
        <Button size="sm" onClick={() => copyLink(baseReferralLink)}>
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Link Copied" : "Copy Ref Link"}
        </Button>
      }
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              Total Sales Volume
            </CardDescription>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(dash?.totalSales)}</div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
              <span>{dash?.visitCount || 0} tracked link visits</span>
              <Badge variant="success">{orders.length} orders</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              Direct (L1) vs Team (L2–L6)
            </CardDescription>
            <Users className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">
              {formatLKR(Number(wallet.directL1Total || 0) + Number(wallet.teamOverrideTotal || 0))}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 flex justify-between">
              <span>L1: {formatLKR(wallet.directL1Total)}</span>
              <span>Team: {formatLKR(wallet.teamOverrideTotal)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              COD Clearance Progress
            </CardDescription>
            <ArrowUpRight className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(wallet.pendingCommissions)}</div>
            <Progress value={clearedRatio} className="mt-2.5" />
            <div className="mt-1 text-[11px] text-slate-500">
              {clearedRatio.toFixed(0)}% cleared ({formatLKR(wallet.clearedTotal)})
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#243f2a] text-white border-[#243f2a]">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px] text-emerald-200">
              Available Balance
            </CardDescription>
            <Wallet className="w-4 h-4 text-emerald-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatLKR(wallet.availableBalance)}</div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-emerald-100/80">
              <span>Paid out: {formatLKR(wallet.paidOutTotal)}</span>
              <button onClick={() => setTab("payouts")} className="underline cursor-pointer text-white font-semibold">
                Withdraw →
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {tab === "overview" && (
        <div className="space-y-6">
          {/* Charts Row */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Sales &amp; Commission Trend</CardTitle>
                <CardDescription>Attributed market revenue vs. earned commissions over time</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#243f2a" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#243f2a" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip formatter={(v: any) => formatLKR(v)} />
                    <Area type="monotone" dataKey="sales" name="Sales" stroke="#243f2a" fill="url(#salesGrad)" strokeWidth={2} />
                    <Area type="monotone" dataKey="commissions" name="Commissions" stroke="#10b981" fill="url(#commGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>Earnings by Network Layer (L1–L6)</CardTitle>
                <CardDescription>Commission distribution across your 6 override tiers</CardDescription>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={layerChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="layer" tick={{ fontSize: 10, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip formatter={(v: any) => formatLKR(v)} />
                    <Bar dataKey="earned" name="Earned" fill="#243f2a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Referral Toolkit & Recent Activity */}
          <div className="grid lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#243f2a]" />
                  Deep-Link &amp; Recruitment Builder
                </CardTitle>
                <CardDescription>Generate product-specific referral links for WhatsApp &amp; social sharing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    Target Product Page
                  </label>
                  <Select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="w-full"
                  >
                    {PRODUCT_OPTIONS.map((p) => (
                      <option key={p.sku} value={p.sku}>{p.label}</option>
                    ))}
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Input readOnly value={deepLink} className="font-mono text-[11px] bg-slate-50" />
                  <Button onClick={() => copyLink(deepLink)}>
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </Button>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1 text-slate-600">
                  <div><strong>Distributor Code:</strong> <span className="font-mono text-slate-900">{dist.distributorCode}</span></div>
                  <div><strong>Upline Sponsor:</strong> <span className="font-mono text-slate-900">{dist.referredByCode || "Root"}</span></div>
                  <div><strong>Commission Plan:</strong> L1 33% • L2 7% • L3 4% • L4 3% • L5 1.5% • L6 1%</div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Recent Commission Ledger</CardTitle>
                <CardDescription>Latest L1–L6 credits and COD clearance status</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Layer</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.slice(0, 6).map((e) => (
                      <TableRow key={e.id}>
                        <TableCell><Badge variant="secondary">L{e.layer}</Badge></TableCell>
                        <TableCell className="font-medium text-slate-800">{e.description}</TableCell>
                        <TableCell className="font-bold text-slate-900">{formatLKR(e.amount)}</TableCell>
                        <TableCell>
                          <Badge variant={e.status === "CLEARED" ? "success" : e.status === "VOIDED" ? "destructive" : "warning"}>
                            {e.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    {entries.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                          No commission entries yet. Share your referral link to start earning.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {tab === "tree" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Multi-Level Downline Genealogy (Layers 1–6)</CardTitle>
                <CardDescription>Filter by layer or search by name, email, or distributor code</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    placeholder="Search downline..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 w-48"
                  />
                </div>
                <Select value={layerFilter} onChange={(e) => setLayerFilter(e.target.value)}>
                  <option value="ALL">All Layers (1–6)</option>
                  {[1, 2, 3, 4, 5, 6].map((l) => (
                    <option key={l} value={String(l)}>Layer {l}</option>
                  ))}
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Layer</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Distributor</TableHead>
                  <TableHead>KYC / Status</TableHead>
                  <TableHead>Personal Sales</TableHead>
                  <TableHead>Override Earned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDownline.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell><Badge variant="success">L{n.layer}</Badge></TableCell>
                    <TableCell className="font-mono font-semibold">{n.distributorCode}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{n.fullName}</div>
                      <div className="text-[11px] text-slate-500">{n.email}</div>
                    </TableCell>
                    <TableCell><Badge variant="outline">{n.kycStatus} • {n.status}</Badge></TableCell>
                    <TableCell>{formatLKR(n.personalSales)}</TableCell>
                    <TableCell className="font-bold text-emerald-700">{formatLKR(n.overrideEarned)}</TableCell>
                  </TableRow>
                ))}
                {filteredDownline.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                      No matching downline recruits found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "ledger" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Commission Ledger</CardTitle>
                <CardDescription>Filter transactions by layer, status, or keyword</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Input
                  placeholder="Search description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-44"
                />
                <Select value={layerFilter} onChange={(e) => setLayerFilter(e.target.value)}>
                  <option value="ALL">All Layers</option>
                  {[1, 2, 3, 4, 5, 6].map((l) => (
                    <option key={l} value={String(l)}>L{l}</option>
                  ))}
                </Select>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">PENDING (COD)</option>
                  <option value="CLEARED">CLEARED</option>
                  <option value="VOIDED">VOIDED</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Layer</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="text-slate-500">{new Date(e.createdAt).toLocaleString()}</TableCell>
                    <TableCell><Badge variant="secondary">L{e.layer}</Badge></TableCell>
                    <TableCell className="font-medium text-slate-900">{e.description}</TableCell>
                    <TableCell className="font-bold">{formatLKR(e.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={e.status === "CLEARED" ? "success" : e.status === "VOIDED" ? "destructive" : "warning"}>
                        {e.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "orders" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Attributed Orders</CardTitle>
                <CardDescription>Orders placed through your personal or downline referral links</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Input
                  placeholder="Search order # or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48"
                />
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="ORDER_PLACED">ORDER_PLACED</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="SHIPPED">SHIPPED</option>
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
                  <TableHead>Customer</TableHead>
                  <TableHead>Ref Code</TableHead>
                  <TableHead>Market Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono font-semibold">{o.orderNumber}</TableCell>
                    <TableCell>{o.customerName}</TableCell>
                    <TableCell className="font-mono">{o.referredByCode}</TableCell>
                    <TableCell className="font-semibold">{formatLKR(o.totalMarketRevenue)}</TableCell>
                    <TableCell><Badge variant="outline">{o.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "payouts" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Commission Withdrawal</CardTitle>
              <CardDescription>Available Balance: <strong className="text-slate-900">{formatLKR(wallet.availableBalance)}</strong></CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPayoutMsg("");
                  payoutMutation.mutate(payoutForm);
                }}
                className="space-y-3"
              >
                <Input
                  type="number"
                  step="0.01"
                  required
                  placeholder="Amount (LKR)"
                  value={payoutForm.amount}
                  onChange={(e) => setPayoutForm((p) => ({ ...p, amount: e.target.value }))}
                />
                <Input
                  type="text"
                  required
                  placeholder="Bank Name (e.g. Commercial Bank)"
                  value={payoutForm.bankName}
                  onChange={(e) => setPayoutForm((p) => ({ ...p, bankName: e.target.value }))}
                />
                <Input
                  type="text"
                  required
                  placeholder="Account Number"
                  value={payoutForm.bankAccountNumber}
                  onChange={(e) => setPayoutForm((p) => ({ ...p, bankAccountNumber: e.target.value }))}
                />
                <Input
                  type="text"
                  required
                  placeholder="Account Holder Name"
                  value={payoutForm.bankAccountHolder}
                  onChange={(e) => setPayoutForm((p) => ({ ...p, bankAccountHolder: e.target.value }))}
                />
                {payoutMsg && <div className="text-xs font-medium text-emerald-700">{payoutMsg}</div>}
                <Button type="submit" disabled={payoutMutation.isPending} className="w-full">
                  {payoutMutation.isPending ? "Submitting..." : "Request Payout"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payout History</CardTitle>
              <CardDescription>Track bank transfers and approval references</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {payouts.map((p) => (
                <div key={p.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{formatLKR(p.amount)}</div>
                    <div className="text-slate-500">{p.bankName} • {p.bankAccountNumber}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant={p.status === "PAID" ? "success" : p.status === "REJECTED" ? "destructive" : "warning"}>
                      {p.status}
                    </Badge>
                    {p.bankReference && <div className="text-[11px] text-slate-500 mt-1">Ref: {p.bankReference}</div>}
                  </div>
                </div>
              ))}
              {payouts.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-8">No payout requests yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
};
