import React, { useMemo, useState } from "react";
import { formatLKR } from "@kiyona/shared-types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { ChevronDown, ChevronRight, GitBranch, Search, Users, Wallet, TrendingUp } from "lucide-react";

export interface RawTreeNode {
  id: string;
  distributorCode: string;
  parentDistributorId?: string | null;
  referredByCode?: string;
  fullName: string;
  email: string;
  contactNumber?: string;
  kycStatus: string;
  status: string;
  layer: number;
  joinedAt: string;
  personalSales: string | number;
  commissionsEarned?: string | number;
  overrideEarned?: string | number;
  orderCount?: number;
}

interface ComputedNode extends RawTreeNode {
  children: ComputedNode[];
  directCount: number;
  subtreeCount: number;
  teamBusinessValue: number;
  teamCommissions: number;
}

interface ReferralTreeExplorerProps {
  nodes: RawTreeNode[];
  title?: string;
  description?: string;
  isLoading?: boolean;
  headerExtra?: React.ReactNode;
}

export const ReferralTreeExplorer: React.FC<ReferralTreeExplorerProps> = ({
  nodes,
  title = "Referral Network Tree",
  description = "Interactive hierarchy showing downline count, business value, and commissions earned",
  isLoading = false,
  headerExtra,
}) => {
  const [viewMode, setViewMode] = useState<"tree" | "table">("tree");
  const [search, setSearch] = useState("");
  const [layerFilter, setLayerFilter] = useState("ALL");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const { roots, flatList, totals } = useMemo(() => {
    const map = new Map<string, ComputedNode>();
    nodes.forEach((n) => {
      map.set(n.id, {
        ...n,
        children: [],
        directCount: 0,
        subtreeCount: 0,
        teamBusinessValue: Number(n.personalSales || 0),
        teamCommissions: Number(n.commissionsEarned ?? n.overrideEarned ?? 0),
      });
    });

    const rootNodes: ComputedNode[] = [];
    map.forEach((node) => {
      if (node.parentDistributorId && map.has(node.parentDistributorId)) {
        map.get(node.parentDistributorId)!.children.push(node);
      } else {
        rootNodes.push(node);
      }
    });

    const computeSubtree = (node: ComputedNode): { count: number; biz: number; comm: number } => {
      let count = 0;
      let biz = Number(node.personalSales || 0);
      let comm = Number(node.commissionsEarned ?? node.overrideEarned ?? 0);
      node.directCount = node.children.length;
      for (const child of node.children) {
        const sub = computeSubtree(child);
        count += 1 + sub.count;
        biz += sub.biz;
        comm += sub.comm;
      }
      node.subtreeCount = count;
      node.teamBusinessValue = biz;
      node.teamCommissions = comm;
      return { count, biz, comm };
    };

    let grandBiz = 0;
    let grandComm = 0;
    rootNodes.forEach((r) => {
      const res = computeSubtree(r);
      grandBiz += res.biz;
      grandComm += res.comm;
    });

    return {
      roots: rootNodes,
      flatList: Array.from(map.values()),
      totals: {
        totalNodes: map.size,
        grandBiz,
        grandComm,
      },
    };
  }, [nodes]);

  const toggleNode = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const setAllExpanded = (val: boolean) => {
    const next: Record<string, boolean> = {};
    flatList.forEach((n) => {
      next[n.id] = val;
    });
    setExpanded(next);
  };

  const matchesSearch = (n: ComputedNode): boolean => {
    const q = search.trim().toLowerCase();
    const layerOk = layerFilter === "ALL" || String(n.layer) === layerFilter;
    const textOk =
      !q ||
      `${n.distributorCode} ${n.fullName} ${n.email} ${n.referredByCode || ""}`
        .toLowerCase()
        .includes(q);
    return layerOk && textOk;
  };

  const hasMatchingDescendant = (n: ComputedNode): boolean => {
    if (matchesSearch(n)) return true;
    return n.children.some(hasMatchingDescendant);
  };

  const renderTreeNode = (node: ComputedNode, depth = 0): React.ReactNode => {
    if ((search.trim() || layerFilter !== "ALL") && !hasMatchingDescendant(node)) {
      return null;
    }
    const isOpen = expanded[node.id] ?? depth < 2;
    const hasChildren = node.children.length > 0;

    return (
      <div key={node.id} className="select-none">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 mb-2 transition-colors ${
            depth === 0
              ? "bg-slate-50 border-slate-200"
              : "bg-white border-slate-200/80 hover:border-slate-300"
          }`}
          style={{ marginLeft: `${Math.min(depth, 6) * 20}px` }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleNode(node.id)}
                className="p-1 rounded-md hover:bg-slate-200/70 text-slate-600 cursor-pointer"
              >
                {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            ) : (
              <span className="w-6 inline-block text-center text-slate-300">•</span>
            )}

            <Badge variant={node.layer === 0 ? "default" : "success"}>
              {node.layer === 0 ? "ROOT" : `L${node.layer}`}
            </Badge>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-slate-900">{node.distributorCode}</span>
                <span className="text-xs font-semibold text-slate-800 truncate">{node.fullName}</span>
                <Badge variant="outline" className="text-[10px]">
                  {node.kycStatus}
                </Badge>
              </div>
              <div className="text-[11px] text-slate-500">
                {node.email} {node.referredByCode ? `• Sponsor: ${node.referredByCode}` : ""}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="text-right">
              <div className="text-[10px] uppercase text-slate-400 font-semibold">Downline</div>
              <div className="font-bold text-slate-900">
                {node.directCount} direct <span className="text-slate-400 font-normal">({node.subtreeCount} total)</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase text-slate-400 font-semibold">Business Value</div>
              <div className="font-bold text-slate-900">
                {formatLKR(node.teamBusinessValue)}
                {Number(node.personalSales || 0) > 0 && (
                  <span className="block text-[10px] font-normal text-slate-500">
                    Self: {formatLKR(node.personalSales)}
                  </span>
                )}
              </div>
            </div>
            <div className="text-right min-w-[90px]">
              <div className="text-[10px] uppercase text-slate-400 font-semibold">Commissions</div>
              <div className="font-bold text-emerald-700">
                {formatLKR(node.commissionsEarned ?? node.overrideEarned ?? 0)}
              </div>
            </div>
          </div>
        </div>

        {hasChildren && isOpen && (
          <div>{node.children.map((child) => renderTreeNode(child, depth + 1))}</div>
        )}
      </div>
    );
  };

  const filteredTable = useMemo(() => flatList.filter(matchesSearch), [flatList, search, layerFilter]);

  return (
    <div className="space-y-4">
      {/* Tree Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="text-[11px] font-semibold uppercase">Total Network Members</CardDescription>
            <Users className="w-4 h-4 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{totals.totalNodes}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{roots.length} root branch(es)</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="text-[11px] font-semibold uppercase">Network Business Value</CardDescription>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-900">{formatLKR(totals.grandBiz)}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Total market revenue across tree</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
            <CardDescription className="text-[11px] font-semibold uppercase">Total Tree Commissions</CardDescription>
            <Wallet className="w-4 h-4 text-emerald-700" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">{formatLKR(totals.grandComm)}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Earned across all active layers</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-[#243f2a]" />
                {title}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {headerExtra}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <Input
                  placeholder="Search code, name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 w-44"
                />
              </div>
              <Select value={layerFilter} onChange={(e) => setLayerFilter(e.target.value)}>
                <option value="ALL">All Layers</option>
                {[0, 1, 2, 3, 4, 5, 6].map((l) => (
                  <option key={l} value={String(l)}>
                    {l === 0 ? "Root (L0)" : `Layer ${l}`}
                  </option>
                ))}
              </Select>
              <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setViewMode("tree")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    viewMode === "tree" ? "bg-white shadow-2xs text-slate-900" : "text-slate-500"
                  }`}
                >
                  Tree
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    viewMode === "table" ? "bg-white shadow-2xs text-slate-900" : "text-slate-500"
                  }`}
                >
                  Table
                </button>
              </div>
              {viewMode === "tree" && (
                <>
                  <Button variant="outline" size="sm" onClick={() => setAllExpanded(true)}>
                    Expand All
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setAllExpanded(false)}>
                    Collapse
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-xs text-slate-400">Loading referral tree...</div>
          ) : viewMode === "tree" ? (
            roots.length > 0 ? (
              <div className="overflow-x-auto pb-2">{roots.map((r) => renderTreeNode(r, 0))}</div>
            ) : (
              <div className="py-10 text-center text-xs text-slate-400">No distributors found in this tree.</div>
            )
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Layer</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Distributor</TableHead>
                  <TableHead>Direct / Total Team</TableHead>
                  <TableHead>Personal Sales</TableHead>
                  <TableHead>Team Business Value</TableHead>
                  <TableHead>Commissions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTable.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell>
                      <Badge variant={n.layer === 0 ? "default" : "success"}>
                        {n.layer === 0 ? "ROOT" : `L${n.layer}`}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-semibold">{n.distributorCode}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-slate-900">{n.fullName}</div>
                      <div className="text-[11px] text-slate-500">{n.email}</div>
                    </TableCell>
                    <TableCell>
                      {n.directCount} direct / <strong>{n.subtreeCount}</strong> total
                    </TableCell>
                    <TableCell>{formatLKR(n.personalSales)}</TableCell>
                    <TableCell className="font-semibold">{formatLKR(n.teamBusinessValue)}</TableCell>
                    <TableCell className="font-bold text-emerald-700">
                      {formatLKR(n.commissionsEarned ?? n.overrideEarned ?? 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

