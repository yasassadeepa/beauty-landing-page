import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatLKR } from "@kiyona/shared-types";
import { siteApi } from "../../lib/api";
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
  BarChart3,
  CheckCircle2,
  GitBranch,
  Package,
  Search,
  Settings,
  Sliders,
  TrendingUp,
  Trophy,
  Truck,
  Users,
  Wallet,
} from "lucide-react";

type Tab = "overview" | "orders" | "products" | "plans" | "distributors" | "tree" | "leaderboard" | "payouts" | "settings";

const PIE_COLORS = ["#243f2a", "#10b981", "#f59e0b", "#7c3aed", "#64748b"];

export const BrandAdminDashboard: React.FC = () => {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [simCost, setSimCost] = useState("650");
  const [deliveryChargeInput, setDeliveryChargeInput] = useState("0");
  const [bankRefInput, setBankRefInput] = useState<Record<string, string>>({});

  // Filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [productSearch, setProductSearch] = useState("");
  const [productCatFilter, setProductCatFilter] = useState("ALL");
  const [distSearch, setDistSearch] = useState("");
  const [distKycFilter, setDistKycFilter] = useState("ALL");
  const [lbPeriod, setLbPeriod] = useState("all");

  // Commission Plan Builder state
  const [planName, setPlanName] = useState("Custom 6-Layer Plan");
  const [calcBase, setCalcBase] = useState("MARKET_PRICE");
  const [missingRule, setMissingRule] = useState("RETAINED_BY_BRAND_ADMIN");
  const [layers, setLayers] = useState([
    { layer: 1, pct: "33.00", label: "Direct Seller (L1)" },
    { layer: 2, pct: "7.00", label: "Introducer (L2)" },
    { layer: 3, pct: "4.00", label: "Layer 3 Override" },
    { layer: 4, pct: "3.00", label: "Layer 4 Override" },
    { layer: 5, pct: "1.50", label: "Layer 5 Override" },
    { layer: 6, pct: "1.00", label: "Layer 6 Override" },
  ]);

  const { data: dash, isLoading } = useQuery({
    queryKey: ["site-dashboard"],
    queryFn: () => siteApi.dashboard(),
  });
  const { data: ordersData } = useQuery({ queryKey: ["site-orders"], queryFn: siteApi.orders });
  const { data: productsData } = useQuery({ queryKey: ["site-products"], queryFn: siteApi.products });
  const { data: plansData } = useQuery({ queryKey: ["site-plans"], queryFn: siteApi.commissionPlans });
  const { data: distData } = useQuery({ queryKey: ["site-distributors"], queryFn: siteApi.distributors });
  const { data: payoutsData } = useQuery({ queryKey: ["site-payouts"], queryFn: siteApi.payouts });
  const { data: treeData, isLoading: treeLoading } = useQuery({
    queryKey: ["site-referral-tree"],
    queryFn: () => siteApi.referralTree(),
  });
  const { data: lbData, isLoading: lbLoading } = useQuery({
    queryKey: ["site-leaderboard", lbPeriod],
    queryFn: () => siteApi.leaderboard(lbPeriod),
  });

  const orderStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => siteApi.updateOrderStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-orders"] });
      qc.invalidateQueries({ queryKey: ["site-dashboard"] });
    },
  });

  const payoutMut = useMutation({
    mutationFn: ({ id, status, bankReference }: { id: string; status: string; bankReference?: string }) =>
      siteApi.processPayout(id, { status, bankReference }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["site-payouts"] }),
  });

  const createPlanMut = useMutation({
    mutationFn: siteApi.createCommissionPlan,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["site-plans"] }),
  });
  const deliveryChargeMut = useMutation({
    mutationFn: (deliveryCharge: string) => siteApi.updateSettings({ deliveryCharge }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["site-dashboard"] }),
  });

  const orders: any[] = ordersData?.orders || [];
  const products: any[] = productsData?.products || [];
  const distributors: any[] = distData?.distributors || [];
  const payouts: any[] = payoutsData?.payouts || [];
  const stats = dash?.stats || {};
  const tenant = dash?.tenant || {};
  const sharePct = Number(tenant.platformProfitSharePct || 10);

  useEffect(() => {
    if (tenant.deliveryCharge !== undefined) {
      setDeliveryChargeInput(String(tenant.deliveryCharge));
    }
  }, [tenant.deliveryCharge]);

  // Filtered datasets
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== "ALL" && o.status !== orderStatusFilter) return false;
      if (
        orderSearch &&
        !`${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.referredByCode}`
          .toLowerCase()
          .includes(orderSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCatFilter !== "ALL" && p.category !== productCatFilter) return false;
      if (productSearch && !`${p.sku} ${p.name} ${p.fullName}`.toLowerCase().includes(productSearch.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [products, productCatFilter, productSearch]);

  const filteredDistributors = useMemo(() => {
    return distributors.filter((d) => {
      if (distKycFilter !== "ALL" && d.kycStatus !== distKycFilter) return false;
      if (
        distSearch &&
        !`${d.distributorCode} ${d.fullName} ${d.nic} ${d.email}`.toLowerCase().includes(distSearch.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [distributors, distKycFilter, distSearch]);

  // Charts Data
  const waterfallChartData = [
    { name: "GMV", amount: Number(stats.totalGmv || 0) },
    { name: "Unit Cost", amount: Number(stats.totalUnitCost || 0) },
    {
      name: "Commissions",
      amount: Number(stats.totalCommissionsPending || 0) + Number(stats.totalCommissionsCleared || 0),
    },
    { name: "Breakage", amount: Number(stats.totalRetainedBreakage || 0) },
    { name: "Super Admin", amount: Number(stats.totalSuperAdminFee || 0) },
    { name: "Brand Net", amount: Number(stats.totalBrandNetProfit || 0) },
  ];

  const profitSplitPieData = [
    { name: "Brand Net Profit", value: Math.max(0, Number(stats.totalBrandNetProfit || 0)) },
    { name: "Unit Cost (COGS)", value: Math.max(0, Number(stats.totalUnitCost || 0)) },
    {
      name: "Distributor Commissions",
      value: Math.max(0, Number(stats.totalCommissionsPending || 0) + Number(stats.totalCommissionsCleared || 0)),
    },
    { name: "Super Admin Fee", value: Math.max(0, Number(stats.totalSuperAdminFee || 0)) },
  ].filter((d) => d.value > 0);

  const navItems: NavItem[] = [
    { id: "overview", label: "Financial Analytics", icon: BarChart3 },
    { id: "orders", label: "COD Orders", icon: Truck, badge: orders.filter((o) => o.status === "ORDER_PLACED").length },
    { id: "products", label: "SKUs & Margin Lab", icon: Package, badge: products.length },
    { id: "plans", label: "Commission Plans", icon: Sliders },
    { id: "distributors", label: "Distributor Network", icon: Users, badge: distributors.length },
    { id: "tree", label: "Referral Tree", icon: GitBranch },
    { id: "leaderboard", label: "Leaderboard", icon: Trophy },
    { id: "payouts", label: "Payout Queue", icon: Wallet, badge: payouts.filter((p) => p.status === "REQUESTED").length },
    { id: "settings", label: "Store Settings", icon: Settings },
  ];

  if (isLoading) {
    return (
      <Layout title="Brand Admin Analytics" subtitle="Loading store financials..." navItems={navItems} activeTab={tab} onTabChange={(t) => setTab(t as Tab)}>
        <div className="p-12 text-center text-slate-500 text-sm">Loading Brand Admin Dashboard...</div>
      </Layout>
    );
  }

  // Live JS Enterprises Margin Simulator
  const c = Number(simCost || 0);
  const jsPrice = +(c * 1.45).toFixed(2);
  const marketPrice = +(jsPrice * 2).toFixed(2);
  const maxDistComm = +(marketPrice * 0.495).toFixed(2);
  const brandGross = +(marketPrice - c - maxDistComm).toFixed(2);
  const superAdminFee = +Math.max(0, brandGross * (sharePct / 100)).toFixed(2);
  const brandNet = +(brandGross - superAdminFee).toFixed(2);

  const totalComm = Number(stats.totalCommissionsPending || 0) + Number(stats.totalCommissionsCleared || 0);
  const clearedPct = totalComm > 0 ? (Number(stats.totalCommissionsCleared || 0) / totalComm) * 100 : 0;

  return (
    <Layout
      title={`${tenant.name || "Kiyona"} — Brand Admin`}
      subtitle={`Site: ${tenant.siteId || "kiyona"} • Platform Share: ${sharePct}% of Brand Gross Profit`}
      navItems={navItems}
      activeTab={tab}
      onTabChange={(t) => setTab(t as Tab)}
    >
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              Total GMV (Market Revenue)
            </CardDescription>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(stats.totalGmv)}</div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
              <span>COGS: {formatLKR(stats.totalUnitCost)}</span>
              <Badge variant="secondary">{stats.orderCount || 0} orders</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              Distributor Commissions
            </CardDescription>
            <Users className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(totalComm)}</div>
            <Progress value={clearedPct} className="mt-2.5" />
            <div className="mt-1 text-[11px] text-slate-500">
              Cleared: {formatLKR(stats.totalCommissionsCleared)} • Pending: {formatLKR(stats.totalCommissionsPending)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px]">
              Retained Breakage &amp; 0.5%
            </CardDescription>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">{formatLKR(stats.totalRetainedBreakage)}</div>
            <div className="mt-1.5 text-[11px] text-slate-500">
              Super Admin Fee ({sharePct}%): <strong className="text-purple-700">{formatLKR(stats.totalSuperAdminFee)}</strong>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#243f2a] text-white border-[#243f2a]">
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="uppercase tracking-wider font-semibold text-[11px] text-emerald-200">
              Brand Net Take-Home Profit
            </CardDescription>
            <Wallet className="w-4 h-4 text-emerald-200" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatLKR(stats.totalBrandNetProfit)}</div>
            <div className="mt-1.5 text-[11px] text-emerald-100/80">
              Gross {formatLKR(stats.totalBrandGrossProfit)} − Fee {formatLKR(stats.totalSuperAdminFee)}
            </div>
          </CardContent>
        </Card>
      </div>

      {tab === "overview" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Financial Waterfall Breakdown</CardTitle>
              <CardDescription>End-to-end LKR flow from Market Revenue to Brand Net Profit</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterfallChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip formatter={(v: any) => formatLKR(v)} />
                  <Bar dataKey="amount" name="Amount (LKR)" radius={[6, 6, 0, 0]}>
                    {waterfallChartData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Revenue Allocation Share</CardTitle>
              <CardDescription>Proportional split of Cost, Commissions, Platform Fee &amp; Net Profit</CardDescription>
            </CardHeader>
            <CardContent className="h-80 flex flex-col items-center justify-center">
              {profitSplitPieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={profitSplitPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                    >
                      {profitSplitPieData.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: any) => formatLKR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-slate-400">Place an order from the storefront to visualize the profit split.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "orders" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Order &amp; COD Verification Center</CardTitle>
                <CardDescription>Transitioning to DELIVERED &amp; PAID clears all L1–L6 commissions &amp; profit entries</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    placeholder="Order #, customer, ref..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="pl-8 w-52"
                  />
                </div>
                <Select value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="ORDER_PLACED">ORDER_PLACED</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="SHIPPED">SHIPPED</option>
                  <option value="ORDER_DELIVERED_PAID">ORDER_DELIVERED_PAID</option>
                  <option value="ORDER_CANCELLED">ORDER_CANCELLED</option>
                  <option value="RETURNED">RETURNED</option>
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
                  <TableHead>Items Subtotal</TableHead>
                  <TableHead>Delivery Charge</TableHead>
                  <TableHead>Total Due</TableHead>
                  <TableHead>Dist Comm</TableHead>
                  <TableHead>Brand Net</TableHead>
                  <TableHead>Super Admin</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Update COD</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono font-semibold">{o.orderNumber}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{o.customerName}</div>
                      <div className="text-[11px] text-slate-500">{o.customerPhone}</div>
                    </TableCell>
                    <TableCell className="font-mono">{o.referredByCode || "—"}</TableCell>
                    <TableCell className="font-semibold">{formatLKR(o.totalMarketRevenue)}</TableCell>
                    <TableCell>{formatLKR(o.deliveryCharge)}</TableCell>
                    <TableCell className="font-semibold">
                      {formatLKR(Number(o.totalMarketRevenue || 0) + Number(o.deliveryCharge || 0))}
                    </TableCell>
                    <TableCell>{formatLKR(o.totalDistributorCommissions)}</TableCell>
                    <TableCell className="font-bold text-emerald-700">{formatLKR(o.brandNetProfit)}</TableCell>
                    <TableCell className="text-purple-700 font-semibold">{formatLKR(o.superAdminShare)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          o.status === "ORDER_DELIVERED_PAID"
                            ? "success"
                            : o.status === "ORDER_CANCELLED" || o.status === "RETURNED"
                            ? "destructive"
                            : "warning"
                        }
                      >
                        {o.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={o.status}
                        onChange={(e) => orderStatusMut.mutate({ id: o.id, status: e.target.value })}
                        className="h-8 text-[11px]"
                      >
                        <option value="ORDER_PLACED">ORDER_PLACED</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="ORDER_DELIVERED_PAID">DELIVERED &amp; PAID (Clear)</option>
                        <option value="ORDER_CANCELLED">CANCELLED (Void)</option>
                        <option value="RETURNED">RETURNED (Clawback)</option>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-8 text-slate-400">
                      No matching orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "products" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>JS Enterprises Unit Margin &amp; Profit-Split Simulator</CardTitle>
              <CardDescription>Test unit cost changes against L1–L6 commissions (49.5%), 0.5% unallocated, and {sharePct}% Super Admin fee</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-slate-500 mb-1">Unit Cost (LKR)</label>
                <Input type="number" value={simCost} onChange={(e) => setSimCost(e.target.value)} className="w-36" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 flex-1 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">JS Price (1.45x)</div>
                  <div className="font-bold mt-0.5">{formatLKR(jsPrice)}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Market Price (2x)</div>
                  <div className="font-bold mt-0.5">{formatLKR(marketPrice)}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Max L1–L6 (49.5%)</div>
                  <div className="font-bold mt-0.5">{formatLKR(maxDistComm)}</div>
                </div>
                <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
                  <div className="text-purple-700">Super Admin ({sharePct}%)</div>
                  <div className="font-bold mt-0.5 text-purple-900">{formatLKR(superAdminFee)}</div>
                </div>
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <div className="text-emerald-700">Brand Net Profit</div>
                  <div className="font-bold mt-0.5 text-emerald-900">{formatLKR(brandNet)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle>Product Catalog ({filteredProducts.length} SKUs)</CardTitle>
                  <CardDescription>Synced SKUs and commissionable market prices</CardDescription>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Input
                    placeholder="Search SKU or product..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-48"
                  />
                  <Select value={productCatFilter} onChange={(e) => setProductCatFilter(e.target.value)}>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat === "ALL" ? "All Categories" : cat}</option>
                    ))}
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Cost</TableHead>
                    <TableHead>JS Wholesale</TableHead>
                    <TableHead>Market Price</TableHead>
                    <TableHead>Retail Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono">{p.sku}</TableCell>
                      <TableCell className="font-semibold text-slate-900">{p.name}</TableCell>
                      <TableCell><Badge variant="outline">{p.category}</Badge></TableCell>
                      <TableCell>{formatLKR(p.costPrice)}</TableCell>
                      <TableCell>{formatLKR(p.wholesaleJsPrice)}</TableCell>
                      <TableCell className="font-semibold">{formatLKR(p.commissionableMarketPrice)}</TableCell>
                      <TableCell>{formatLKR(p.storefrontRetailPrice)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "plans" && (
        <div className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Create New Plan Version</CardTitle>
              <CardDescription>Configure L1–L6 percentages and missing upline rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="Plan Name" />
              <div className="grid grid-cols-2 gap-2">
                <Select value={calcBase} onChange={(e) => setCalcBase(e.target.value)}>
                  <option value="MARKET_PRICE">MARKET_PRICE</option>
                  <option value="PROFIT_MARGIN">PROFIT_MARGIN</option>
                </Select>
                <Select value={missingRule} onChange={(e) => setMissingRule(e.target.value)}>
                  <option value="RETAINED_BY_BRAND_ADMIN">RETAINED_BY_BRAND_ADMIN</option>
                  <option value="DYNAMIC_COMPRESSION">DYNAMIC_COMPRESSION</option>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {layers.map((l, idx) => (
                  <div key={l.layer} className="p-2 rounded-lg border border-slate-200 bg-slate-50">
                    <div className="text-[10px] font-semibold text-slate-500 mb-1">Layer {l.layer} (%)</div>
                    <Input
                      type="number"
                      step="0.1"
                      value={l.pct}
                      onChange={(e) => {
                        const next = [...layers];
                        next[idx] = { ...l, pct: e.target.value };
                        setLayers(next);
                      }}
                      className="h-8"
                    />
                  </div>
                ))}
              </div>
              <Button
                className="w-full"
                disabled={createPlanMut.isPending}
                onClick={() =>
                  createPlanMut.mutate({
                    name: planName,
                    calculationBase: calcBase,
                    missingUplineRule: missingRule,
                    maxLayers: 6,
                    layerPercentages: layers,
                  })
                }
              >
                {createPlanMut.isPending ? "Publishing..." : "Publish New Plan Version"}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Commission Plan History</CardTitle>
              <CardDescription>Active and archived multi-level structures</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(plansData?.plans || []).map((plan: any) => (
                <div key={plan.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-slate-900">{plan.name}</span>
                      <span className="ml-2 text-xs text-slate-500">v{plan.version} • {plan.calculationBase}</span>
                    </div>
                    {plan.isActive && <Badge variant="success">ACTIVE</Badge>}
                  </div>
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {(plan.layerPercentages || []).map((l: any) => (
                      <div key={l.layer} className="p-2 rounded-lg bg-white border border-slate-200 text-center">
                        <div className="text-[10px] text-slate-500">L{l.layer}</div>
                        <div className="text-xs font-bold text-[#243f2a]">{l.pct}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "distributors" && (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>Distributor Network Roster ({filteredDistributors.length})</CardTitle>
                <CardDescription>Search by distributor code, NIC, name, or filter by KYC status</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Input
                  placeholder="Search code, name, NIC..."
                  value={distSearch}
                  onChange={(e) => setDistSearch(e.target.value)}
                  className="w-52"
                />
                <Select value={distKycFilter} onChange={(e) => setDistKycFilter(e.target.value)}>
                  <option value="ALL">All KYC Statuses</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="PENDING">PENDING</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name &amp; Email</TableHead>
                  <TableHead>Sponsor</TableHead>
                  <TableHead>NIC</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>KYC</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDistributors.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-mono font-semibold">{d.distributorCode}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{d.fullName}</div>
                      <div className="text-[11px] text-slate-500">{d.email}</div>
                    </TableCell>
                    <TableCell className="font-mono">{d.referredByCode || "ROOT"}</TableCell>
                    <TableCell>{d.nic}</TableCell>
                    <TableCell>{d.contactNumber}</TableCell>
                    <TableCell>
                      <Badge variant={d.kycStatus === "VERIFIED" ? "success" : "warning"}>{d.kycStatus}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === "tree" && (
        <ReferralTreeExplorer
          nodes={treeData?.nodes || []}
          isLoading={treeLoading}
          title={`${tenant.name || "Store"} — Full Referral Tree`}
          description="Complete distributor hierarchy with downline counts, business value, and commissions earned"
        />
      )}

      {tab === "leaderboard" && (
        <LeaderboardView
          entries={lbData?.entries || []}
          period={lbPeriod}
          onPeriodChange={setLbPeriod}
          isLoading={lbLoading}
        />
      )}

      {tab === "settings" && (
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Delivery Charge</CardTitle>
            <CardDescription>
              Set the flat delivery fee added once to each new order. The fee is shown separately to customers and is not included in product revenue or commission calculations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                deliveryChargeMut.mutate(deliveryChargeInput);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Delivery charge (LKR)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={deliveryChargeInput}
                  onChange={(event) => {
                    setDeliveryChargeInput(event.target.value);
                    deliveryChargeMut.reset();
                  }}
                  className="max-w-xs"
                />
              </div>
              {deliveryChargeMut.isError && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {deliveryChargeMut.error.message}
                </p>
              )}
              {deliveryChargeMut.isSuccess && (
                <p role="status" className="text-sm font-medium text-emerald-700">
                  Delivery charge updated.
                </p>
              )}
              <Button type="submit" disabled={deliveryChargeMut.isPending}>
                {deliveryChargeMut.isPending ? "Saving..." : "Save Delivery Charge"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "payouts" && (
        <Card>
          <CardHeader>
            <CardTitle>Distributor Payout Queue</CardTitle>
            <CardDescription>Approve bank transfers and record transaction references</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {payouts.map((p) => (
              <div key={p.id} className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <div className="text-sm font-bold text-slate-900">{formatLKR(p.amount)}</div>
                  <div className="text-slate-500">{p.bankName} • {p.bankAccountNumber} ({p.bankAccountHolder})</div>
                </div>
                <div className="flex items-center gap-2">
                  {p.status === "REQUESTED" ? (
                    <>
                      <Input
                        placeholder="Bank Transfer Ref"
                        value={bankRefInput[p.id] || ""}
                        onChange={(e) => setBankRefInput((prev) => ({ ...prev, [p.id]: e.target.value }))}
                        className="w-40 h-8"
                      />
                      <Button
                        size="sm"
                        onClick={() => payoutMut.mutate({ id: p.id, status: "PAID", bankReference: bankRefInput[p.id] || "BANK-TXN" })}
                      >
                        Mark Paid
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => payoutMut.mutate({ id: p.id, status: "REJECTED" })}
                      >
                        Reject
                      </Button>
                    </>
                  ) : (
                    <Badge variant={p.status === "PAID" ? "success" : "destructive"}>{p.status}</Badge>
                  )}
                </div>
              </div>
            ))}
            {payouts.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-8">No payout requests pending.</p>
            )}
          </CardContent>
        </Card>
      )}
    </Layout>
  );
};
