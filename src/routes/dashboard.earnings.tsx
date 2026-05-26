import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { motion } from "framer-motion";
import {
  TrendingUp, DollarSign, Download, ArrowUpRight,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { useEarnings, useTransactions } from "@/hooks/useApi";

const PROPOSAL_SERIES = [
  { m: "Jan", sent: 12, won: 4 }, { m: "Feb", sent: 18, won: 7 },
  { m: "Mar", sent: 15, won: 6 }, { m: "Apr", sent: 22, won: 10 },
  { m: "May", sent: 19, won: 9 }, { m: "Jun", sent: 25, won: 13 },
];

const CATEGORY_REVENUE = [
  { name: "Engineering", value: 42000, color: "#8B5CF6" },
  { name: "AI/ML", value: 28000, color: "#06B6D4" },
  { name: "Design", value: 18000, color: "#EC4899" },
  { name: "Marketing", value: 8000, color: "#10B981" },
];

export const Route = createFileRoute("/dashboard/earnings")({
  head: () => ({ meta: [{ title: "Earnings — TalentStage" }] }),
  component: Earnings,
});

const TOOLTIP_STYLE = {
  contentStyle: {
    background: "rgba(255,255,255,0.98)",
    border: "1px solid #ede9f8",
    borderRadius: 12,
    fontSize: 12,
  },
};

function Earnings() {
  const { data: earningsData } = useEarnings();
  const { data: txData } = useTransactions();

  const earningsSeries = earningsData?.series?.map((s) => ({ m: s.month.slice(0, 3), v: s.amount })) ?? [];
  const transactions = txData ?? [];
  const totalLifetime = earningsData?.total ?? 0;
  const thisMonth = earningsSeries[earningsSeries.length - 1]?.v ?? 0;
  const inEscrow = earningsData?.pending ?? 0;

  return (
    <DashboardShell variant="freelancer" title="Earnings & Finance" subtitle="Track your income, withdrawals, and platform analytics.">
      {/* Top stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {[
          { label: "Total lifetime", value: totalLifetime, prefix: "$", delta: "+24% YoY", color: "text-primary" },
          { label: "This month", value: thisMonth, prefix: "$", delta: "+18%", color: "text-accent" },
          { label: "In escrow", value: inEscrow, prefix: "$", delta: "2 milestones", color: "text-amber-400" },
          { label: "Avg per project", value: 0, prefix: "$", delta: "Last 6 projects", color: "text-neon-green" },
        ].map(({ label, value, prefix, delta, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-white p-5 ">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className={`mt-2 text-2xl font-bold font-display ${color}`}>
              {prefix}<AnimatedCounter to={value} />
            </div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{delta}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-3 mb-4">
        {/* Monthly earnings */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-5 ">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold font-display">Monthly Earnings</h3>
              <p className="text-xs text-muted-foreground">Full year 2025</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-neon-green bg-neon-green/10 border border-neon-green/20 rounded-full px-2.5 py-1">
              <TrendingUp className="h-3 w-3" /> +24% YoY
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer>
              <AreaChart data={earningsSeries}>
                <defs>
                  <linearGradient id="eg1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f0fb" />
                <XAxis dataKey="m" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`$${v.toLocaleString()}`, "Earnings"]} />
                <Area type="monotone" dataKey="v" stroke="#A78BFA" strokeWidth={2.5} fill="url(#eg1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue by category (pie) */}
        <div className="rounded-2xl border border-border bg-white p-5 ">
          <h3 className="text-sm font-semibold font-display mb-4">Revenue by Category</h3>
          <div className="h-44">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={CATEGORY_REVENUE}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {CATEGORY_REVENUE.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5">
            {CATEGORY_REVENUE.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  {c.name}
                </div>
                <span className="font-semibold">${(c.value / 1000).toFixed(0)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Proposal analytics bar chart */}
      <div className="mb-4 rounded-2xl border border-border bg-white p-5 ">
        <h3 className="text-sm font-semibold font-display mb-4">Proposal Analytics (Sent vs. Won)</h3>
        <div className="h-48">
          <ResponsiveContainer>
            <BarChart data={PROPOSAL_SERIES} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f0fb" />
              <XAxis dataKey="m" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip {...TOOLTIP_STYLE} />
              <Legend formatter={(v) => <span style={{ fontSize: 11, color: "#94A3B8" }}>{v}</span>} />
              <Bar dataKey="sent" name="Proposals Sent" fill="#8B5CF6" radius={[4, 4, 0, 0]} opacity={0.7} />
              <Bar dataKey="won" name="Proposals Won" fill="#06B6D4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions */}
      <div className="rounded-2xl border border-border bg-white p-5 ">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold font-display">Transaction History</h3>
          <button className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
        <div className="space-y-2">
          {transactions.map((tx, i) => (
            <motion.div
              key={(tx as any)._id ?? (tx as any).id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center justify-between rounded-xl border border-border bg-gray-50 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${tx.type === "Payment" ? "bg-neon-green/10 border border-neon-green/20" : "bg-amber-400/10 border border-amber-400/20"}`}>
                  {tx.type === "Payment"
                    ? <DollarSign className="h-3.5 w-3.5 text-neon-green" />
                    : <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
                  }
                </div>
                <div>
                  <div className="text-sm font-medium">{(tx as any).description ?? (tx as any).project}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {(tx as any).createdAt
                      ? new Date((tx as any).createdAt).toLocaleDateString()
                      : (tx as any).date}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className={`text-sm font-bold ${tx.type === "Payment" ? "text-neon-green" : "text-amber-400"}`}>
                  {tx.type === "Payment" ? "+" : "-"}${tx.amount.toLocaleString()}
                </div>
                <div className={`text-[10px] ${tx.status === "Completed" ? "text-neon-green" : "text-amber-400"}`}>
                  {tx.status}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
