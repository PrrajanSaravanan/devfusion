import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Button } from "@/components/ui/button";
import {
  BadgeCheck, Sparkles, Star, ChevronRight, Trophy,
  DollarSign, Clock, Target, MessageSquare, TrendingUp,
  CheckCircle, ChevronDown, Loader2,
} from "lucide-react";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useMyProjects, useProjectProposals, useUpdateProposalStatus, type ApiProposal } from "@/hooks/useApi";

export const Route = createFileRoute("/client/proposals")({
  head: () => ({ meta: [{ title: "Proposals — TalentStage" }] }),
  component: Proposals,
});

function Proposals() {
  const { data: projects, isLoading: projectsLoading } = useMyProjects();
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [projectOpen, setProjectOpen] = useState(false);

  // Auto-select first project when loaded
  const activeProjectId = selectedProjectId || (projects?.[0]?._id ?? "");
  const selectedProject = projects?.find((p) => p._id === activeProjectId);

  const { data: proposals, isLoading: proposalsLoading } = useProjectProposals(activeProjectId);
  const updateStatus = useUpdateProposalStatus();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const sorted = (proposals ?? []).slice().sort((a, b) => (b.aiScore ?? 0) - (a.aiScore ?? 0));
  const selected = sorted.find((p) => p._id === selectedId) ?? sorted[0] ?? null;
  const shortlisted = sorted.filter((p) => (p.aiScore ?? 0) >= 75);

  const isLoading = projectsLoading || proposalsLoading;

  function handleHire(proposalId: string) {
    updateStatus.mutate({ id: proposalId, status: "Accepted" });
  }
  function handleReject(proposalId: string) {
    updateStatus.mutate({ id: proposalId, status: "Rejected" });
  }

  return (
    <DashboardShell
      variant="client"
      title="Proposals"
      subtitle={selectedProject ? `${sorted.length} proposals · "${selectedProject.title}"` : "Select a project to view proposals"}
    >
      {/* Project picker */}
      {projects && projects.length > 1 && (
        <div className="relative mb-4 inline-block">
          <button
            onClick={() => setProjectOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-medium shadow-sm hover:bg-gray-50"
          >
            {selectedProject?.title ?? "Select project"}
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
          {projectOpen && (
            <div className="absolute left-0 top-full z-20 mt-1 w-72 rounded-xl border border-border bg-white shadow-lg">
              {projects.map((p) => (
                <button
                  key={p._id}
                  onClick={() => { setSelectedProjectId(p._id); setProjectOpen(false); setSelectedId(null); }}
                  className="block w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl"
                >
                  {p.title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AI Evaluator Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/8 to-accent/5 p-4"
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-sm font-semibold">AI Proposal Evaluator</span>
          </div>
          <span className="text-xs text-muted-foreground">
            Each proposal scored on relevance, clarity, and value for money.
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-semibold text-amber-600">
              {shortlisted.length} of {sorted.length} shortlisted
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          {[
            { label: "Relevance", desc: "Skill & experience alignment", weight: "45%", color: "text-primary" },
            { label: "Clarity", desc: "Proposal quality & specificity", weight: "30%", color: "text-accent" },
            { label: "Value", desc: "Budget fit & ROI estimate", weight: "25%", color: "text-green-600" },
          ].map(({ label, desc, weight, color }) => (
            <div key={label} className="rounded-xl border border-border bg-white/60 p-2.5">
              <div className={`font-semibold ${color}`}>
                {label} <span className="font-normal text-muted-foreground">({weight})</span>
              </div>
              <div className="mt-0.5 text-muted-foreground">{desc}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && sorted.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center">
          <Target className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <h3 className="mb-1 font-semibold">No proposals yet</h3>
          <p className="text-sm text-muted-foreground">Proposals will appear here once freelancers apply.</p>
        </div>
      )}

      {!isLoading && sorted.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
          {/* List */}
          <div className="space-y-3">
            {sorted.map((p, i) => (
              <ProposalCard
                key={p._id}
                proposal={p}
                rank={i + 1}
                isSelected={selected?._id === p._id}
                onSelect={() => setSelectedId(p._id)}
                onHire={() => handleHire(p._id)}
                onReject={() => handleReject(p._id)}
                isPending={updateStatus.isPending}
              />
            ))}
          </div>

          {/* Detail panel */}
          <div>
            <div className="lg:sticky lg:top-6">
              <AnimatePresence mode="wait">
                {selected && (
                  <motion.div
                    key={selected._id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl border border-border bg-white p-5 shadow-card"
                  >
                    <ProposalDetail
                      proposal={selected}
                      onHire={() => handleHire(selected._id)}
                      onReject={() => handleReject(selected._id)}
                      isPending={updateStatus.isPending}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function ProposalCard({
  proposal: p, rank, isSelected, onSelect, onHire, onReject, isPending,
}: {
  proposal: ApiProposal;
  rank: number;
  isSelected: boolean;
  onSelect: () => void;
  onHire: () => void;
  onReject: () => void;
  isPending: boolean;
}) {
  const f = typeof p.freelancer === "object" ? p.freelancer : null;
  const overall = p.aiScore ?? 0;
  const shortlisted = overall >= 75;
  const bid = typeof p.bid === "number" ? p.bid : Number(p.bid) || 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.05 }}
      onClick={onSelect}
      className={`relative cursor-pointer rounded-2xl border p-4 transition-all ${
        isSelected
          ? "border-primary/40 bg-purple-50 shadow-sm"
          : "border-border bg-white hover:border-purple-200 hover:bg-gray-50"
      }`}
    >
      {/* Rank badges */}
      <div className="absolute -top-2.5 left-4 flex items-center gap-2">
        <span className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
          rank === 1 ? "bg-amber-400 text-black"
          : rank === 2 ? "bg-slate-400 text-black"
          : rank === 3 ? "bg-amber-700 text-white"
          : "bg-gray-100 text-muted-foreground"
        }`}>
          #{rank}
        </span>
        {shortlisted && (
          <span className="flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-primary">
            <Sparkles className="h-2.5 w-2.5" /> AI Shortlisted
          </span>
        )}
        {p.status === "Accepted" && (
          <span className="flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
            <CheckCircle className="h-2.5 w-2.5" /> Accepted
          </span>
        )}
        {p.status === "Rejected" && (
          <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
            Rejected
          </span>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
        {f && (
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-white">
              {f.avatar || f.name?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-semibold">{f.name}</span>
                {f.isVerified && <BadgeCheck className="h-3.5 w-3.5 text-primary" />}
              </div>
              <div className="text-xs text-muted-foreground">{f.title}</div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {f.rating} · ${f.hourlyRate}/hr
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <ProgressRing
            value={overall}
            size={48}
            strokeWidth={4}
            color={overall >= 80 ? "primary" : overall >= 65 ? "accent" : "pink"}
            label="AI"
          />
          <div className="space-y-1 text-[10px]">
            <MiniBar label="Rel" value={p.relevance ?? 0} />
            <MiniBar label="Cla" value={p.clarity ?? 0} />
            <MiniBar label="Val" value={p.value ?? 0} />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="flex items-center gap-1.5 rounded-lg border border-border bg-gray-50 px-2.5 py-1">
          <DollarSign className="h-3 w-3 text-green-600" />
          <span className="font-semibold">${bid.toLocaleString()}</span>
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-border bg-gray-50 px-2.5 py-1">
          <Clock className="h-3 w-3 text-accent" />
          {p.timeline}
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-border bg-gray-50 px-2.5 py-1">
          <Target className="h-3 w-3 text-primary" />
          {p.deliverables?.length ?? 0} deliverables
        </span>
      </div>

      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{p.coverLetter}</p>

      <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        {p.status === "Pending" && (
          <>
            <Button size="sm" disabled={isPending} onClick={onHire} className="bg-gradient-primary text-white text-xs">
              Hire
            </Button>
            <Button variant="outline" size="sm" disabled={isPending} onClick={onReject} className="text-xs border-border">
              Pass
            </Button>
          </>
        )}
        {p.status === "Accepted" && (
          <Link to="/dashboard/contracts">
            <Button size="sm" className="bg-green-600 text-white text-xs hover:bg-green-700">
              <CheckCircle className="mr-1 h-3 w-3" /> View Contract
            </Button>
          </Link>
        )}
        <button onClick={onSelect} className="ml-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          Details <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </motion.div>
  );
}

function MiniBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-5 text-muted-foreground">{label}</span>
      <div className="h-1 w-14 rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${value >= 80 ? "bg-primary" : value >= 65 ? "bg-accent" : "bg-amber-400"}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="w-5 text-right font-medium">{value}</span>
    </div>
  );
}

function ProposalDetail({
  proposal: p, onHire, onReject, isPending,
}: {
  proposal: ApiProposal;
  onHire: () => void;
  onReject: () => void;
  isPending: boolean;
}) {
  const f = typeof p.freelancer === "object" ? p.freelancer : null;
  const overall = p.aiScore ?? 0;
  const bid = typeof p.bid === "number" ? p.bid : Number(p.bid) || 0;

  return (
    <div className="space-y-4">
      {f && (
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-white">
            {f.avatar || f.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold">{f.name}</span>
              {f.isVerified && <BadgeCheck className="h-4 w-4 text-primary" />}
              {overall >= 75 && (
                <span className="flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  <Sparkles className="h-2.5 w-2.5" /> Shortlisted
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">{f.title} · {f.location}</div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {f.rating} ({f.reviews} reviews) · {f.completedProjects} projects
            </div>
          </div>
        </div>
      )}

      {/* Overall score */}
      <div className="flex items-center gap-4 rounded-xl border border-border bg-gray-50 p-4">
        <ProgressRing
          value={overall}
          size={64}
          strokeWidth={5}
          color={overall >= 80 ? "primary" : overall >= 65 ? "accent" : "pink"}
          label="Score"
        />
        <div>
          <div className="text-sm font-semibold">
            AI Score: <span className="text-primary">{overall}/100</span>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {overall >= 85 ? "Excellent — highly recommended"
              : overall >= 75 ? "Good match — worth considering"
              : overall >= 65 ? "Partial match — some gaps"
              : "Weak match — see other proposals"}
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      <div>
        <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Score Breakdown
        </div>
        <div className="space-y-3">
          {[
            { label: "Relevance", value: p.relevance ?? 0, icon: Target, desc: "Skill & experience alignment" },
            { label: "Clarity", value: p.clarity ?? 0, icon: MessageSquare, desc: "Proposal quality & specificity" },
            { label: "Value for Money", value: p.value ?? 0, icon: TrendingUp, desc: "Budget fit & ROI estimate" },
          ].map(({ label, value, icon: Icon, desc }) => (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {label}
                </div>
                <span className={`text-xs font-bold ${value >= 80 ? "text-green-600" : value >= 65 ? "text-amber-600" : "text-red-600"}`}>
                  {value}/100
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className={`h-full rounded-full ${value >= 80 ? "bg-gradient-primary" : value >= 65 ? "bg-amber-400" : "bg-red-400"}`}
                />
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Cover letter */}
      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Cover Letter
        </div>
        <p className="text-xs leading-relaxed text-foreground/80">{p.coverLetter}</p>
      </div>

      {/* Deliverables */}
      {p.deliverables && p.deliverables.length > 0 && (
        <div>
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Deliverables
          </div>
          <ul className="space-y-1.5">
            {p.deliverables.map((d) => (
              <li key={d} className="flex items-center gap-2 text-xs text-foreground/80">
                <CheckCircle className="h-3 w-3 shrink-0 text-green-500" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Bid + timeline */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-gray-50 p-3 text-center">
          <div className="text-lg font-bold text-primary">${bid.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">Fixed Bid</div>
        </div>
        <div className="rounded-xl border border-border bg-gray-50 p-3 text-center">
          <div className="text-lg font-bold">{p.timeline}</div>
          <div className="text-xs text-muted-foreground">Timeline</div>
        </div>
      </div>

      {p.status === "Pending" && (
        <div className="flex gap-2">
          <Button className="flex-1 bg-gradient-primary text-white" disabled={isPending} onClick={onHire}>
            Hire Freelancer
          </Button>
          <Button variant="outline" className="border-border" disabled={isPending} onClick={onReject}>
            Pass
          </Button>
          <Link to="/dashboard/messages">
            <Button variant="outline" className="border-border">
              <MessageSquare className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      )}
      {p.status === "Accepted" && (
        <Link to="/dashboard/contracts" className="block">
          <Button className="w-full bg-green-600 text-white hover:bg-green-700">
            <CheckCircle className="mr-2 h-4 w-4" /> View Contract
          </Button>
        </Link>
      )}
    </div>
  );
}
