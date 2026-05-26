import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import {
  TrendingUp, Users, Briefcase, DollarSign, Sparkles, Star, ArrowRight, Zap,
} from "lucide-react";
import { useFreelancers, useMyProjects } from "@/hooks/useApi";
import { useAuth } from "@/store/auth";
import { FreelancerCard } from "@/components/FreelancerCard";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

const BUDGET_SERIES = [
  { m: "Jan", v: 12000 }, { m: "Feb", v: 8000 }, { m: "Mar", v: 15000 },
  { m: "Apr", v: 9500 }, { m: "May", v: 17000 }, { m: "Jun", v: 14000 },
];

export const Route = createFileRoute("/client/")({
  head: () => ({ meta: [{ title: "Client Dashboard — TalentStage" }] }),
  component: ClientDashboard,
});

function ClientDashboard() {
  const user = useAuth((s) => s.user);
  const { data: apiFreelancers } = useFreelancers();
  const { data: myProjects } = useMyProjects();
  const freelancers = apiFreelancers ?? [];
  const openProjects = myProjects?.filter((p) => p.status === "Open") ?? [];
  const activeProjects = openProjects.length;

  return (
    <DashboardShell
      variant="client"
      title={`${user ? `Welcome, ${user.name.split(" ")[0]}` : "Client Dashboard"}`}
      subtitle="Manage your projects, proposals, and team."
    >
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-5">
        {[
          { label: "Open Projects", value: String(activeProjects), delta: `${myProjects?.length ?? 0} total`, icon: Briefcase, color: "text-primary" },
          { label: "Total Projects", value: String(myProjects?.length ?? 0), delta: "all time", icon: Users, color: "text-accent" },
          { label: "Budget Spent", value: "$0", delta: "of budget", icon: DollarSign, color: "text-neon-green" },
          { label: "Avg AI Match", value: "91%", delta: "Across all hires", icon: Sparkles, color: "text-neon-pink" },
        ].map(({ label, value, delta, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl border border-border bg-white p-5 ">
            <Icon className={`h-5 w-5 ${color} mb-3`} />
            <div className="text-2xl font-bold font-display">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{delta}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-4">
        {/* Budget chart */}
        <div className="lg:col-span-2 rounded-2xl border border-border bg-white p-5 ">
          <h3 className="text-sm font-semibold font-display mb-4">Budget Analytics (6 months)</h3>
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={BUDGET_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f0fb" />
                <XAxis dataKey="m" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ background: "rgba(255,255,255,0.98)", border: "1px solid #ede9f8", borderRadius: 12, fontSize: 12 }}
                  formatter={(v: number) => [`$${v.toLocaleString()}`, "Spend"]}
                />
                <Bar dataKey="v" name="Spend" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Active projects */}
        <div className="rounded-2xl border border-border bg-white p-5 ">
          <h3 className="text-sm font-semibold font-display mb-4">Open Projects</h3>
          <div className="space-y-3">
            {openProjects.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-6">No open projects yet. Post a project to get started.</p>
            )}
            {openProjects.slice(0, 4).map((proj) => (
              <div key={proj._id} className="rounded-xl border border-border bg-gray-50 p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="text-xs font-medium line-clamp-1">{proj.title}</div>
                  <div className="text-[10px] text-muted-foreground">{proj.deadline}</div>
                </div>
                <div className="text-[10px] text-muted-foreground mb-2">{proj.proposalsCount} proposal{proj.proposalsCount !== 1 ? "s" : ""}</div>
                <div className="flex gap-1.5">
                  {proj.skills.slice(0, 3).map((s) => (
                    <span key={s} className="rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-[10px] font-medium text-primary">{s}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Recommended Freelancers */}
      <div className="rounded-2xl border border-border bg-white p-5  mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold font-display">AI Recommended Freelancers</h3>
          </div>
          <button className="text-xs text-accent hover:underline">View all</button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {freelancers.slice(0, 3).map((f, i) => (
            <FreelancerCard key={(f as any)._id ?? (f as any).id} f={f as any} index={i} />
          ))}
        </div>
      </div>

      {/* Payment milestones */}
      <div className="rounded-2xl border border-border bg-white p-5 ">
        <h3 className="text-sm font-semibold font-display mb-4">Upcoming Payment Milestones</h3>
        <div className="space-y-2.5">
          {[
            { project: "AI Dashboard SaaS", milestone: "M3: Charts + AI panel", amount: 3500, due: "Jun 28", status: "Due soon" },
            { project: "Brand Identity", milestone: "M2: Final delivery", amount: 2750, due: "Jun 30", status: "Pending" },
            { project: "RAG Chatbot", milestone: "M1: Data pipeline", amount: 2000, due: "Jul 10", status: "Pending" },
          ].map((m) => (
            <div key={m.milestone} className="flex items-center justify-between rounded-xl border border-border bg-gray-50 px-4 py-3">
              <div>
                <div className="text-xs font-semibold">{m.project}</div>
                <div className="text-[10px] text-muted-foreground">{m.milestone} · Due {m.due}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  m.status === "Due soon" ? "bg-amber-400/10 border-amber-400/30 text-amber-400" : "bg-gray-50 border-border text-muted-foreground"
                }`}>{m.status}</span>
                <div className="text-sm font-bold text-neon-green">${m.amount.toLocaleString()}</div>
                <button className="rounded-lg bg-gradient-primary px-3 py-1.5 text-[10px] font-bold text-white shadow-glow">
                  Release
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
