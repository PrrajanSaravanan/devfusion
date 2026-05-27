import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { motion } from "framer-motion";
import { BadgeCheck, Clock, DollarSign, Loader2, Star, Users } from "lucide-react";
import { useContracts } from "@/hooks/useApi";

export const Route = createFileRoute("/client/hired")({
  head: () => ({ meta: [{ title: "Hired freelancers — TalentStage" }] }),
  component: HiredFreelancers,
});

function HiredFreelancers() {
  const { data: contracts, isLoading } = useContracts();

  const activeContracts = (contracts ?? []).filter(
    (c) => c.status === "Active" || c.status === "Completed"
  );

  return (
    <DashboardShell variant="client" title="Hired freelancers" subtitle="People currently on your team.">
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && activeContracts.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="mb-1 font-semibold">No hired freelancers yet</h3>
          <p className="mb-4 text-sm text-muted-foreground">Accept a proposal to start a contract.</p>
          <Link to="/client/proposals">
            <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90">
              View Proposals
            </button>
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeContracts.map((c, i) => {
          const f: any = typeof c.freelancer === "object" ? c.freelancer : null;
          const progress = c.milestones > 0
            ? Math.round((c.completedMilestones / c.milestones) * 100)
            : 0;

          return (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="rounded-2xl border border-border bg-white p-5 shadow-card"
            >
              {/* Freelancer header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-white">
                  {f?.avatar || f?.name?.slice(0, 2).toUpperCase() || "FL"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm truncate">{f?.name ?? "Freelancer"}</span>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {f?.rating ?? "—"}
                  </div>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                  c.status === "Active"
                    ? "bg-green-50 border-green-200 text-green-700"
                    : "bg-gray-50 border-gray-200 text-gray-600"
                }`}>
                  {c.status}
                </span>
              </div>

              {/* Project */}
              <h3 className="text-sm font-semibold mb-3 line-clamp-2">{c.projectTitle}</h3>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="rounded-lg bg-gray-50 border border-border p-2.5">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-0.5">
                    <DollarSign className="h-3 w-3" /> Budget
                  </div>
                  <div className="text-sm font-semibold">{c.budget}</div>
                </div>
                <div className="rounded-lg bg-gray-50 border border-border p-2.5">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mb-0.5">
                    <Clock className="h-3 w-3" /> Deadline
                  </div>
                  <div className="text-sm font-semibold">
                    {new Date(c.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Progress</span>
                  <span>{c.completedMilestones}/{c.milestones} milestones · {progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gradient-primary transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <Link to="/workspace/$id" params={{ id: c._id }}>
                <button className="w-full rounded-xl bg-gradient-primary py-2 text-xs font-semibold text-white hover:opacity-90 transition">
                  Open Workspace
                </button>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
