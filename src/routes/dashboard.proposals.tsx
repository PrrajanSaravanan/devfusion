import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import {
  BrainCircuit, Target, ShieldCheck, MessageSquare, Plus,
  ArrowRight, Clock, Loader2,
} from "lucide-react";
import { useState } from "react";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { AIBadge } from "@/components/ui/AIBadge";
import { useMyProposals } from "@/hooks/useApi";

export const Route = createFileRoute("/dashboard/proposals")({
  head: () => ({ meta: [{ title: "Proposals — TalentStage" }] }),
  component: Proposals,
});

const STATUS_STYLES: Record<string, string> = {
  Pending:  "bg-amber-50 border-amber-200 text-amber-700",
  Accepted: "bg-green-50 border-green-200 text-green-700",
  Rejected: "bg-red-50 border-red-200 text-red-700",
};

function Proposals() {
  const { data: apiProposals, isLoading } = useMyProposals();

  const rawList = apiProposals ?? [];

  const normalised = rawList.map((p) => {
    const isApi = "_id" in p;
    return {
      id:        isApi ? (p as any)._id  : (p as any).id,
      project:   isApi ? ((p as any).project?.title ?? "Project") : (p as any).project,
      client:    isApi ? ((p as any).project?.postedBy?.name ?? "Client") : (p as any).client,
      bid:       isApi ? `$${(p as any).bid}` : (p as any).bid,
      status:    p.status,
      aiScore:   (p as any).aiScore ?? 75,
      clarity:   (p as any).clarity ?? 75,
      relevance: (p as any).relevance ?? 75,
      value:     (p as any).value ?? 75,
      submitted: isApi ? new Date((p as any).createdAt).toLocaleDateString() : (p as any).submitted,
    };
  });

  const [selected, setSelected] = useState(() => normalised[0] ?? null);

  const total    = normalised.length;
  const accepted = normalised.filter((p) => p.status === "Accepted").length;
  const avgScore = total > 0 ? Math.round(normalised.reduce((s, p) => s + p.aiScore, 0) / total) : 0;

  return (
    <DashboardShell variant="freelancer" title="My Proposals" subtitle="Track and optimise your proposals with AI scoring.">
      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: "Total Sent",   value: String(total),    icon: Target },
          { label: "Accepted",     value: String(accepted), icon: ShieldCheck },
          { label: "Avg AI Score", value: String(avgScore), icon: BrainCircuit },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-white p-4 text-center shadow-card">
            <Icon className="h-4 w-4 text-primary mx-auto mb-1.5" />
            <div className="text-xl font-bold font-display">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        {/* List */}
        <div className="space-y-3">
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {!isLoading && normalised.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
              <Target className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <h3 className="font-semibold mb-1">No proposals yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Browse projects and submit your first proposal.</p>
              <Link to="/marketplace">
                <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition">
                  <Plus className="h-4 w-4" /> Browse Projects
                </button>
              </Link>
            </div>
          )}

          {normalised.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setSelected(p)}
              className={`cursor-pointer rounded-2xl border p-4 transition-all shadow-sm ${
                selected?.id === p.id
                  ? "border-primary/40 bg-purple-50"
                  : "border-border bg-white hover:border-purple-200 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[p.status] ?? STATUS_STYLES.Pending}`}>
                      {p.status}
                    </span>
                    <AIBadge label={`AI ${p.aiScore}`} />
                  </div>
                  <h4 className="mt-1.5 text-sm font-semibold line-clamp-1">{p.project}</h4>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{p.client}</span>
                    <span>·</span>
                    <span>{p.bid}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{p.submitted}</span>
                  </div>
                </div>
                <ProgressRing value={p.aiScore} size={44} strokeWidth={3} color="primary" />
              </div>

              {/* Score bars */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { label: "Clarity",   val: p.clarity },
                  { label: "Relevance", val: p.relevance },
                  { label: "Value",     val: p.value },
                ].map(({ label, val }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-[10px] mb-0.5">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-semibold">{val}</span>
                    </div>
                    <div className="h-1 rounded-full bg-gray-100">
                      <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Detail panel */}
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border border-border bg-white p-5 shadow-card h-fit sticky top-20"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm font-display">Proposal Details</h3>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[selected.status] ?? STATUS_STYLES.Pending}`}>
                {selected.status}
              </span>
            </div>

            <h4 className="text-sm font-semibold leading-snug mb-3">{selected.project}</h4>

            {/* AI Score */}
            <div className="flex items-center gap-4 p-3 rounded-xl bg-purple-50 border border-purple-100 mb-4">
              <ProgressRing value={selected.aiScore} size={64} strokeWidth={5} color="primary" />
              <div>
                <div className="text-xs font-semibold text-primary mb-0.5">AI Score</div>
                <div className="text-2xl font-bold font-display">{selected.aiScore}</div>
                <div className="text-[10px] text-muted-foreground">
                  {selected.aiScore >= 85 ? "Excellent" : selected.aiScore >= 70 ? "Good" : "Needs improvement"}
                </div>
              </div>
            </div>

            {/* Breakdown */}
            <div className="space-y-3 mb-4">
              {[
                { label: "Clarity",   val: selected.clarity,   tip: "How clearly your proposal is written" },
                { label: "Relevance", val: selected.relevance, tip: "How well it matches the project requirements" },
                { label: "Value",     val: selected.value,     tip: "Competitiveness of your bid" },
              ].map(({ label, val, tip }) => (
                <div key={label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{label}</span>
                    <span className={`text-xs font-bold ${val >= 80 ? "text-green-600" : val >= 60 ? "text-amber-600" : "text-red-600"}`}>{val}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all ${val >= 80 ? "bg-green-500" : val >= 60 ? "bg-amber-500" : "bg-red-500"}`}
                      style={{ width: `${val}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{tip}</p>
                </div>
              ))}
            </div>

            {/* AI Tips */}
            {selected.aiScore < 90 && (
              <div className="rounded-xl border border-purple-100 bg-purple-50 p-3 mb-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary mb-2">
                  <BrainCircuit className="h-3.5 w-3.5" />
                  AI Improvement Tips
                </div>
                <ul className="space-y-1.5 text-xs text-gray-600">
                  {selected.clarity < 85 && <li>• Add an opening paragraph that directly addresses the client's pain point.</li>}
                  {selected.relevance < 85 && <li>• Reference specific skills from the job posting to boost relevance.</li>}
                  {selected.value < 85 && <li>• Break down your bid into milestones to justify the total cost.</li>}
                </ul>
              </div>
            )}

            <div className="flex gap-2">
              {selected.status === "Accepted" && (
                <Link to="/dashboard/contracts" className="flex-1">
                  <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-green-600 py-2 text-xs font-semibold text-white hover:bg-green-700 transition">
                    View Contract <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Link>
              )}
              <Link to="/dashboard/messages" className="flex-1">
                <button className="w-full flex items-center justify-center gap-2 rounded-xl border border-border bg-white py-2 text-xs font-medium hover:bg-gray-50 transition">
                  <MessageSquare className="h-3.5 w-3.5 text-primary" /> Message Client
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardShell>
  );
}
