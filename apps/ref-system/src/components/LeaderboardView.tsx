import React, { useMemo, useState } from "react";
import { formatLKR } from "@kiyona/shared-types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Award, Medal, Search, Trophy } from "lucide-react";

export interface LeaderboardRow {
  rank: number;
  distributorId: string;
  distributorCode: string;
  fullName: string;
  tenantSiteId: string;
  kycStatus: string;
  orderCount: number;
  businessValue: string | number;
  commissionsEarned: string | number;
  downlineCount: number;
  teamDownlineCount?: number;
}

interface LeaderboardViewProps {
  entries: LeaderboardRow[];
  period: string;
  onPeriodChange: (p: string) => void;
  isLoading?: boolean;
  highlightCode?: string;
  headerExtra?: React.ReactNode;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  entries,
  period,
  onPeriodChange,
  isLoading = false,
  highlightCode,
  headerExtra,
}) => {
  const [search, setSearch] = useState("");
  const [teamScope, setTeamScope] = useState<"direct" | "team6">("direct");
  const [sortBy, setSortBy] = useState<"businessValue" | "commissionsEarned" | "team">("businessValue");

  const getTeamCount = (row: LeaderboardRow) =>
    teamScope === "team6" ? Number(row.teamDownlineCount ?? row.downlineCount ?? 0) : Number(row.downlineCount ?? 0);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = entries.filter(
      (e) =>
        !q ||
        `${e.distributorCode} ${e.fullName} ${e.tenantSiteId}`.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) => {
      if (sortBy === "team") {
        return getTeamCount(b) - getTeamCount(a);
      }
      return Number(b[sortBy] || 0) - Number(a[sortBy] || 0);
    });
  }, [entries, search, sortBy, teamScope]);

  const top3 = sortedAndFiltered.slice(0, 3);
  const chartData = sortedAndFiltered.slice(0, 10).map((e) => ({
    code: e.distributorCode,
    businessValue: Number(e.businessValue || 0),
    commissions: Number(e.commissionsEarned || 0),
  }));

  const podiumStyles = [
    { border: "border-amber-300 bg-amber-50/50", icon: Trophy, iconCls: "text-amber-600", label: "#1 Top Performer" },
    { border: "border-slate-300 bg-slate-50", icon: Medal, iconCls: "text-slate-500", label: "#2 Runner Up" },
    { border: "border-orange-200 bg-orange-50/40", icon: Award, iconCls: "text-orange-600", label: "#3 Third Place" },
  ];

  return (
    <div className="space-y-6">
      {/* Top 3 Podium */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {top3.map((item, idx) => {
            const st = podiumStyles[idx];
            const Icon = st.icon;
            return (
              <Card key={item.distributorId} className={st.border}>
                <CardHeader className="pb-2 flex-row items-center justify-between space-y-0">
                  <Badge variant="outline" className="bg-white">{st.label}</Badge>
                  <Icon className={`w-5 h-5 ${st.iconCls}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-base font-bold text-slate-900 truncate">{item.fullName}</div>
                  <div className="text-xs font-mono text-slate-500">
                    {item.distributorCode} • {item.tenantSiteId}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <div className="text-[10px] uppercase text-slate-500">Business Value</div>
                      <div className="font-bold text-slate-900">{formatLKR(item.businessValue)}</div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-slate-500">Commissions</div>
                      <div className="font-bold text-emerald-700">{formatLKR(item.commissionsEarned)}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Top 10 Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Top 10 Performers — Business Value vs. Commissions</CardTitle>
          <CardDescription>Ranked by attributed market revenue and commissions earned</CardDescription>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="code" tick={{ fontSize: 10, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip formatter={(v: any) => formatLKR(v)} />
              <Bar dataKey="businessValue" name="Business Value" fill="#243f2a" radius={[6, 6, 0, 0]} />
              <Bar dataKey="commissions" name="Commissions" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Ranked Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <CardTitle>Distributor Leaderboard ({sortedAndFiltered.length})</CardTitle>
              <CardDescription>Filter by timeframe, sort metric, or search distributor</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {headerExtra}
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
                <button
                  type="button"
                  onClick={() => setTeamScope("direct")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    teamScope === "direct"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Direct (L1)
                </button>
                <button
                  type="button"
                  onClick={() => setTeamScope("team6")}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${
                    teamScope === "team6"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  6-Layer Team
                </button>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <Input
                  placeholder="Search distributor..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-8 w-44"
                />
              </div>
              <Select value={period} onChange={(e) => onPeriodChange(e.target.value)}>
                <option value="all">All Time</option>
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
              </Select>
              <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
                <option value="businessValue">Sort: Business Value</option>
                <option value="commissionsEarned">Sort: Commissions</option>
                <option value="team">
                  {teamScope === "team6" ? "Sort: 6-Layer Team" : "Sort: Direct Team"}
                </option>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-xs text-slate-400">Loading leaderboard...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Rank</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Distributor</TableHead>
                  <TableHead>{teamScope === "team6" ? "6-Layer Team (L1–L6)" : "Direct Recruits (L1)"}</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Business Value</TableHead>
                  <TableHead>Commissions Earned</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAndFiltered.map((row, idx) => {
                  const isMe = highlightCode && row.distributorCode === highlightCode;
                  return (
                    <TableRow key={row.distributorId} className={isMe ? "bg-emerald-50/70" : ""}>
                      <TableCell className="font-bold">#{idx + 1}</TableCell>
                      <TableCell className="font-mono font-semibold">
                        {row.distributorCode}
                        {isMe && <Badge variant="success" className="ml-2">You</Badge>}
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-slate-900">{row.fullName}</div>
                        <div className="text-[11px] text-slate-500">{row.tenantSiteId} • {row.kycStatus}</div>
                      </TableCell>
                      <TableCell>{getTeamCount(row)}</TableCell>
                      <TableCell>{row.orderCount}</TableCell>
                      <TableCell className="font-semibold">{formatLKR(row.businessValue)}</TableCell>
                      <TableCell className="font-bold text-emerald-700">{formatLKR(row.commissionsEarned)}</TableCell>
                    </TableRow>
                  );
                })}
                {sortedAndFiltered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-slate-400">
                      No distributors match your filter.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

