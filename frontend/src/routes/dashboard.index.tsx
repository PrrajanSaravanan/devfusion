import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import {
  Wallet, Briefcase, Target, ShieldCheck, Sparkles, TrendingUp,
  MessageSquare, ArrowRight, Zap,
} from "lucide-react";
import { useEarnings, useConversations, useProjects, useMyProposals } from "@/hooks/useApi";
import { useAuth } from "@/store/auth";
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  BarChart, Bar, Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { ProgressRing } from "@/components/ui/ProgressRing";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — TalentStage" }] }),
  component: FreelancerDashboard,
});

function StatWidget({
  label, value, delta, icon, trend = "up", accent = "primary",
}: {
  label: string; value: string; delta: string; icon: React.ReactNode;
  trend?: "up" | "down" | "neutral"; accent?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-white p-5  transition hover:border-primary/20"
    >
      <div className="pointer-events-none absolute -right-6 -bottom-6 h-20 w-20 rounded-full bg-primary/10 blur-2xl opacity-0 transition group-hover:opacity-100" />
      <div className="flex items-start justify-between">
        <div className={`grid h-10 w-10 place-items-center rounded-xl bg-${accent}/15 border border-${accent}/20`}>
          {icon}
        </div>
        <span className={`text-xs font-semibold ${trend === "up" ? "text-neon-green" : trend === "down" ? "text-destructive" : "text-muted-foreground"}`}>
          {delta}
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold font-display">{value}</div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </motion.div>
  );
}

function FreelancerDashboard() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const user = useAuth((s) => s.user);
  const firstName = user?.name?.split(" ")[0] ?? "Alex";

  const { data: earnings, isLoading: earningsLoading } = useEarnings();
  const { data: conversations, isLoading: convsLoading } = useConversations();
  const { data: apiProjects, isLoading: projectsLoading } = useProjects();
  const { data: apiProposals, isLoading: proposalsLoading } = useMyProposals();

  const earningsSeries = earnings?.series?.map((s) => ({ m: s.month.slice(0, 3), v: s.amount })) ?? [];
  const displayProjects = apiProjects ?? [];
  const displayProposals = apiProposals ?? [];

  return (
    <DashboardShell
      variant="freelancer"
      title={`${greeting}, ${firstName} 👋`}
      subtitle="Here's what's happening with your work today."
    >
      {/* Quick action bar */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { label: "Post availability", icon: Zap },
          { label: "Browse projects", icon: Target },
          { label: "Send proposal", icon: ArrowRight },
        ].map(({ label, icon: Icon }) => (
          <button
            key={label}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-gray-50 px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatWidget
          label="Total earnings"
          value={earningsLoading ? "…" : earnings ? `$${earnings.total.toLocaleString()}` : "$0"}
          delta={earnings ? `$${earnings.pending.toLocaleString()} pending` : "No earnings yet"}
          icon={<Wallet className="h-5 w-5 text-primary" />}
          accent="primary"
          trend={earnings?.pending ? "neutral" : "neutral"}
        />
        <StatWidget
          label="Active contracts"
          value={earningsLoading ? "…" : String(earnings?.activeContracts ?? 0)}
          delta="Contracts in progress"
          icon={<Briefcase className="h-5 w-5 text-accent" />}
          accent="accent"
          trend="neutral"
        />
        <StatWidget
          label="Proposals sent"
          value={proposalsLoading ? "…" : String(displayProposals.length)}
          delta={displayProposals.length === 0 ? "Send your first proposal" : `${displayProposals.filter((p) => p.status === "Accepted").length} accepted`}
          icon={<Target className="h-5 w-5 text-chart-4" />}
          accent="chart-4"
        />
        <StatWidget
          label="AI Profile Score"
          value="92/100"
          delta="Top 8%"
          icon={<ShieldCheck className="h-5 w-5 text-neon-green" />}
          accent="neon-green"
        />
      </div>

      {/* Row 2 */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Earnings chart */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-6 ">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold font-display">Earnings analytics</h3>
              <p className="text-xs text-muted-foreground">Last 12 months</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-neon-green/10 border border-neon-green/20 px-2.5 py-1 text-xs font-semibold text-neon-green">
                <TrendingUp className="h-3 w-3" /> +24% YoY
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={earningsSeries}>
                <defs>
                  <linearGradient id="earn-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="m" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255,255,255,0.98)", border: "1px solid #ede9f8",
                    borderRadius: 12, fontSize: 12,
                  }}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, "Earnings"]}
                />
                <Area type="monotone" dataKey="v" stroke="#A78BFA" strokeWidth={2.5} fill="url(#earn-grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Suggestions + Profile */}
        <div className="space-y-4">
          {/* Profile completion */}
          <div className="rounded-2xl border border-border bg-white p-4 ">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold">Profile completion</div>
              <span className="text-xs text-accent font-bold">92%</span>
            </div>
            <div className="flex items-center gap-4">
              <ProgressRing value={92} size={72} strokeWidth={5} color="primary" label="Score" />
              <div className="flex-1 space-y-1.5">
                {[
                  { label: "Portfolio", done: true },
                  { label: "Skills verified", done: true },
                  { label: "LinkedIn linked", done: false },
                ].map(({ label, done }) => (
                  <div key={label} className="flex items-center gap-2 text-xs">
                    <div className={`h-3.5 w-3.5 rounded-full flex items-center justify-center shrink-0 ${done ? "bg-neon-green/20 border border-neon-green/40" : "bg-gray-50 border border-border"}`}>
                      {done && <span className="text-neon-green text-[8px]">✓</span>}
                    </div>
                    <span className={done ? "text-foreground" : "text-muted-foreground"}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/12 to-accent/8 p-4 ">
            <div className="flex items-center gap-2 text-sm font-semibold mb-3">
              <Sparkles className="h-4 w-4 text-accent" />
              AI Suggestions
            </div>
            <ul className="space-y-2 text-xs">
              {[
                "Add a fintech case study to lift portfolio score by ~8 pts.",
                "Proposals sent within 2h win 22% more often.",
                "Verify TypeScript to unlock 14 new matches this week.",
              ].map((t, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl border border-border bg-gray-50 p-2.5">
                  <Sparkles className="h-3 w-3 text-accent mt-0.5 shrink-0" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Row 3 */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Projects */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-6 ">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold font-display">Recommended projects</h3>
            <Link to="/marketplace" className="text-xs text-accent hover:underline flex items-center gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {projectsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-6 w-6 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
              </div>
            ) : displayProjects.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-muted-foreground">No projects yet.</p>
                <Link to="/marketplace" className="mt-2 inline-block text-xs text-primary hover:underline">
                  Browse projects to get started
                </Link>
              </div>
            ) : (
              displayProjects.slice(0, 4).map((p) => (
                <div key={(p as any)._id ?? (p as any).id} className="flex items-center justify-between py-3 group">
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="text-sm font-medium group-hover:text-primary transition line-clamp-1">{p.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                      <span>{p.budget}</span>
                      <span>·</span>
                      <span>{p.deadline}</span>
                      <span>·</span>
                      <span>{(p as any).proposalsCount ?? (p as any).proposals ?? 0} proposals</span>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" className="border-border bg-gray-50 text-xs hover:border-primary/30 hover:bg-primary/10 shrink-0">
                    Apply
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="rounded-2xl border border-border bg-white p-5 ">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <MessageSquare className="h-4 w-4 text-accent" />
              Messages
            </div>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
              {conversations ? conversations.filter((c) => c.unread > 0).length : 0}
            </span>
          </div>
          <ul className="space-y-2.5">
            {convsLoading ? (
              <li className="flex items-center justify-center py-6">
                <div className="h-5 w-5 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
              </li>
            ) : !conversations || conversations.length === 0 ? (
              <li className="py-4 text-center">
                <p className="text-xs text-muted-foreground">No messages yet.</p>
              </li>
            ) : (
              conversations.slice(0, 4).map((c) => (
                <li key={c.partner._id} className="flex items-start gap-3 rounded-xl border border-border bg-gray-50 p-2.5 transition hover:border-primary/20 cursor-pointer">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-primary text-xs font-bold text-white">
                    {c.partner.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold truncate">{c.partner.name}</div>
                      <div className="text-[10px] text-muted-foreground shrink-0 ml-1">
                        {new Date(c.lastMessage.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">{c.lastMessage.content}</div>
                  </div>
                  {c.unread > 0 && <span className="h-2 w-2 rounded-full bg-accent mt-1 shrink-0" />}
                </li>
              ))
            )}
          </ul>
          <Link to="/dashboard/messages">
            <button className="mt-3 w-full rounded-xl border border-border bg-gray-50 py-1.5 text-xs text-center text-muted-foreground hover:text-foreground transition">
              Open all messages
            </button>
          </Link>
        </div>
      </div>

      {/* Row 4 — Proposals */}
      <div className="mt-4 rounded-2xl border border-border bg-white p-6 ">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold font-display">Recent proposals</h3>
          <Link to="/dashboard/proposals" className="text-xs text-accent hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {proposalsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : displayProposals.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No proposals yet.</p>
            <Link to="/marketplace" className="mt-2 inline-block text-xs text-primary hover:underline">
              Browse projects to get started
            </Link>
          </div>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {displayProposals.slice(0, 4).map((p) => {
            const isApi = "_id" in p;
            const id = isApi ? (p as any)._id : (p as any).id;
            const status = p.status;
            const aiScore = (p as any).aiScore ?? 75;
            const projectTitle = isApi
              ? ((p as any).project?.title ?? "Project")
              : (p as any).project;
            const bidVal = isApi ? `$${(p as any).bid}` : (p as any).bid;
            const clientVal = isApi
              ? ((p as any).project?.postedBy?.name ?? "Client")
              : (p as any).client;
            return (
              <div key={id} className="rounded-xl border border-border bg-gray-50 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                    status === "Accepted" ? "bg-neon-green/10 border-neon-green/30 text-neon-green" :
                    status === "Rejected" ? "bg-destructive/10 border-destructive/30 text-destructive" :
                    "bg-amber-400/10 border-amber-400/30 text-amber-400"
                  }`}>
                    {status}
                  </span>
                  <span className="text-xs font-bold text-primary">{aiScore}</span>
                </div>
                <div className="text-xs font-medium line-clamp-2">{projectTitle}</div>
                <div className="text-[10px] text-muted-foreground mt-1">{bidVal} · {clientVal}</div>
                <div className="mt-2 h-1 rounded-full bg-gray-50">
                  <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${aiScore}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardShell>
  );
}
