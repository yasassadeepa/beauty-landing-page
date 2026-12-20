import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatLKR } from "@kiyona/shared-types";
import { distributorApi } from "../../lib/api";
import { Layout, NavItem } from "../../components/Layout";
import { ReferralTreeExplorer } from "../../components/ReferralTreeExplorer";
import { LeaderboardView } from "../../components/LeaderboardView";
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
  Trophy,
  Users,
  Wallet,
} from "lucide-react";

type Tab = "overview" | "tree" | "leaderboard" | "ledger" | "orders" | "payouts";

const PRODUCT_OPTIONS = [
  { sku: "", label: "Storefront Home (All Products)" },
  { sku: "aaryan-anti-wrinkle-serum", label: "Aaryan Anti-Wrinkle Face Serum (50ml)" },
  { sku: "aaryan-anti-acne-serum", label: "Aaryan Anti-Acne Salicylic 2% Serum (50ml)" },
  { sku: "aaryan-hair-serum", label: "Aaryan Hair Serum (50ml)" },
  { sku: "aaryan-foot-crack-cream", label: "Aaryan Foot Crack Healing Cream (30g)" },
  { sku: "aaryan-kumkumadhi-face-cream", label: "Aaryan Kumkumadhi Face Cream (30g)" },
  { sku: "aaryan-vitamin-c-face-serum", label: "Aaryan Vitamin C Face Serum (50ml)" },
  { sku: "aaryan-body-lotion", label: "Aaryan Body Lotion (200ml)" },
  { sku: "aaryan-herbal-soap", label: "Aaryan Herbal Soap (100g)" },
  { sku: "aaryan-head-massage-oil", label: "Aaryan Head Massage Oil (100ml)" },
  { sku: "aaryan-pain-relief-oil", label: "Aaryan Pain Relief Oil (100ml)" },
  { sku: "aaryan-peenas-oil", label: "Aaryan Peenas Oil (100ml)" },
  { sku: "aaryan-elixir-perfume", label: "Aaryan Élixir Eau de Parfum (30ml)" },
  { sku: "aaryan-elixir-pour-homme", label: "Aaryan Élixir Pour Homme (30ml)" },
];

export const DistributorDashboard: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [copied, setCopied] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [layerFilter, setLayerFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lbPeriod, setLbPeriod] = useState("all");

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
  const { data: lbData, isLoading: lbLoading } = useQuery({
    queryKey: ["dist-leaderboard", lbPeriod],
    queryFn: () => distributorApi.leaderboard(lbPeriod),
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
  const referredCustomers: any[] = dash?.referredCustomers || [];
  const referredCustomerCount = Number(dash?.referredCustomerCount || referredCustomers.length);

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
    { id: "tree", label: "Referral Tree", icon: GitBranch, badge: downline.length },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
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
  const baseReferralLink = dash?.referralLink || `${window.location.origin}/?ref=${dist.distributorCode}`;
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
              <Badge variant="success">{referredCustomerCount} customers</Badge>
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

          <Card>
            <CardHeader>
              <CardTitle>Recent Customer Signups</CardTitle>
              <CardDescription>Customer accounts created through your personal referral link</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Signed Up</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {referredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-semibold text-slate-900">{customer.fullName}</TableCell>
                      <TableCell>{customer.email}</TableCell>
                      <TableCell>{customer.phone || "—"}</TableCell>
                      <TableCell className="text-slate-500">
                        {new Date(customer.referredAt || customer.createdAt).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  {referredCustomers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                        No referred customer signups yet. Customer accounts registered through your link will appear here.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "tree" && (
        <ReferralTreeExplorer
          nodes={downline.map((n) => ({
            ...n,
            parentDistributorId: n.parentDistributorId === dist.id ? null : n.parentDistributorId,
          }))}
          title={`Downline Referral Tree — ${dist.distributorCode || ""}`}
          description="Expand branches to inspect downline count, personal & team business value, and commissions"
        />
      )}

      {tab === "leaderboard" && (
        <LeaderboardView
          entries={lbData?.entries || []}
          period={lbPeriod}
          onPeriodChange={setLbPeriod}
          isLoading={lbLoading}
          highlightCode={dist.distributorCode}
        />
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
