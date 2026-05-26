import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { freelancers, type Freelancer } from "@/data/mock";
import { Button } from "@/components/ui/button";
import {
  BadgeCheck, Sparkles, Star, ChevronRight, Trophy,
  DollarSign, Clock, Target, MessageSquare, TrendingUp, CheckCircle,
} from "lucide-react";
import { ProgressRing } from "@/components/ui/ProgressRing";

const PROJECT = {
  title: "Build an AI Dashboard for Analytics SaaS",
  budget: "$8k–$12k",
  skills: ["Next.js", "Recharts", "Tailwind", "TypeScript"],
};

type MockProposal = {
  id: string;
  freelancerId: string;
  bid: number;
  timeline: string;
  coverLetter: string;
  deliverables: string[];
  submitted: string;
};

type ScoredProposal = MockProposal & {
  freelancer: Freelancer;
  relevance: number;
  clarity: number;
  value: number;
  overall: number;
  shortlisted: boolean;
  aiNote: string;
};

const MOCK_PROPOSALS: MockProposal[] = [
  {
    id: "mp1", freelancerId: "f2", bid: 9500, timeline: "5 weeks",
    coverLetter: "I specialize in Next.js and TypeScript and have shipped 3 similar SaaS analytics dashboards. I'll deliver a production-ready product with Recharts integration, real-time data pipeline hooks, and an AI insights panel. Two milestones with weekly demos for full transparency.",
    deliverables: ["Responsive Next.js dashboard", "Recharts + data pipeline hooks", "AI insights panel", "Auth & role-based access", "Deployment + documentation"],
    submitted: "2 days ago",
  },
  {
    id: "mp2", freelancerId: "f3", bid: 13500, timeline: "6 weeks",
    coverLetter: "As an AI/ML engineer I can architect the entire insights layer — anomaly detection, trend forecasting, and natural language query on your data. The higher rate reflects deep AI specialization. Your dashboard will have capabilities competitors can't easily replicate.",
    deliverables: ["AI anomaly detection module", "Trend forecasting engine", "Natural-language query interface", "Dashboard integration layer", "Model monitoring setup"],
    submitted: "3 days ago",
  },
  {
    id: "mp3", freelancerId: "f8", bid: 10200, timeline: "5 weeks",
    coverLetter: "My background in data science gives me an edge on the analytics and AI insights side. I've used Recharts and Tailwind in prior projects and focus on statistical accuracy and clear insight communication. Happy to do a paid discovery sprint first.",
    deliverables: ["Data pipeline architecture", "Statistical model layer", "Recharts visualisations", "AI insights algorithm", "Performance analytics view"],
    submitted: "4 days ago",
  },
  {
    id: "mp4", freelancerId: "f1", bid: 8200, timeline: "4 weeks",
    coverLetter: "I design data-heavy products for fintech and AI companies. I'll build the UX system, wireframes, and a Figma handoff ready for engineering. The dashboard will have a clear hierarchy for AI insights and an intuitive exploration experience.",
    deliverables: ["UX research + wireframes", "Design system + tokens", "Figma component library", "Clickable prototype", "Frontend supervision during build"],
    submitted: "5 days ago",
  },
  {
    id: "mp5", freelancerId: "f5", bid: 7500, timeline: "5 weeks",
    coverLetter: "I'm a React engineer comfortable with various frontend stacks. I can build out the dashboard frontend and wire up your charts to the backend. I'm fast and budget-friendly. Let me know what API shape you're working with.",
    deliverables: ["Frontend React build", "Chart components", "Responsive layout", "API integration", "Cross-browser testing"],
    submitted: "6 days ago",
  },
  {
    id: "mp6", freelancerId: "f6", bid: 6000, timeline: "3 weeks",
    coverLetter: "I build Webflow sites with CMS and SEO. I'm a quick learner and can help with the frontend presentation layer. My pricing is very competitive and I can start immediately.",
    deliverables: ["Front-end layout", "CMS content setup", "SEO optimisation", "Analytics tracking"],
    submitted: "1 week ago",
  },
];

const SCORES: Record<string, { relevance: number; clarity: number; value: number; aiNote: string }> = {
  mp1: {
    relevance: 94, clarity: 91, value: 86,
    aiNote: "Strong skill alignment: Next.js and TypeScript are direct matches for the brief. Structured deliverables and a milestone approach indicate delivery confidence. Top recommendation overall.",
  },
  mp2: {
    relevance: 76, clarity: 88, value: 56,
    aiNote: "Excellent AI depth but the $13,500 bid exceeds the budget ceiling and web/frontend skills are absent from the profile. Consider only if AI architecture is the primary requirement.",
  },
  mp3: {
    relevance: 72, clarity: 83, value: 73,
    aiNote: "Strong data-science background supports the analytics layer. Limited frontend experience but self-reported Recharts use is a positive signal. Solid second-tier option.",
  },
  mp4: {
    relevance: 68, clarity: 79, value: 80,
    aiNote: "Design-focused proposal — valuable for UX but doesn't address the engineering brief. Best engaged as a design partner alongside a full-stack developer.",
  },
  mp5: {
    relevance: 61, clarity: 65, value: 85,
    aiNote: "Budget-friendly but vague — no specific analytics or AI dashboard experience. Cover letter lacks technical specifics and measurable outcomes.",
  },
  mp6: {
    relevance: 36, clarity: 53, value: 91,
    aiNote: "Webflow and SEO background is a poor match for a Next.js + AI SaaS dashboard. Not recommended despite the attractive price point.",
  },
};

function scoreProposals(): ScoredProposal[] {
  return MOCK_PROPOSALS.map((p) => {
    const f = freelancers.find((fl) => fl.id === p.freelancerId)!;
    const s = SCORES[p.id];
    const overall = Math.round(s.relevance * 0.45 + s.clarity * 0.30 + s.value * 0.25);
    return { ...p, freelancer: f, ...s, overall, shortlisted: overall >= 80 };
  }).sort((a, b) => b.overall - a.overall);
}

const SCORED = scoreProposals();

export const Route = createFileRoute("/client/proposals")({
  head: () => ({ meta: [{ title: "Proposals — TalentStage" }] }),
  component: Proposals,
});

function Proposals() {
  const [selected, setSelected] = useState<ScoredProposal>(SCORED[0]);
  const [hiredId, setHiredId] = useState<string | null>(null);

  const shortlisted = SCORED.filter((p) => p.shortlisted);

  return (
    <DashboardShell
      variant="client"
      title="Proposals"
      subtitle={`${MOCK_PROPOSALS.length} proposals · "${PROJECT.title}"`}
    >
      {/* AI Evaluator Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/12 to-accent/8 p-4 backdrop-blur-xl"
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
            <span className="text-xs font-semibold text-amber-400">
              {shortlisted.length} of {MOCK_PROPOSALS.length} shortlisted
            </span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
          {[
            { label: "Relevance", desc: "Skill & experience alignment", weight: "45%", color: "text-primary" },
            { label: "Clarity", desc: "Proposal quality & specificity", weight: "30%", color: "text-accent" },
            { label: "Value", desc: "Budget fit & ROI estimate", weight: "25%", color: "text-neon-green" },
          ].map(({ label, desc, weight, color }) => (
            <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-2.5">
              <div className={`font-semibold ${color}`}>
                {label} <span className="font-normal text-muted-foreground">({weight})</span>
              </div>
              <div className="mt-0.5 text-muted-foreground">{desc}</div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Two-column layout */}
      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        {/* Proposal list */}
        <div className="space-y-3">
          {SCORED.map((p, i) => (
            <ProposalCard
              key={p.id}
              proposal={p}
              rank={i + 1}
              isSelected={selected?.id === p.id}
              isHired={hiredId === p.id}
              onSelect={() => setSelected(p)}
              onHire={() => setHiredId(p.id)}
            />
          ))}
        </div>

        {/* Detail panel */}
        <div>
          <div className="lg:sticky lg:top-6">
            <AnimatePresence mode="wait">
              {selected && (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-white/10 bg-card/70 p-5 backdrop-blur-xl"
                >
                  <ProposalDetail
                    proposal={selected}
                    isHired={hiredId === selected.id}
                    onHire={() => setHiredId(selected.id)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

function ProposalCard({
  proposal: p, rank, isSelected, isHired, onSelect, onHire,
}: {
  proposal: ScoredProposal;
  rank: number;
  isSelected: boolean;
  isHired: boolean;
  onSelect: () => void;
  onHire: () => void;
}) {
  const f = p.freelancer;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.05 }}
      onClick={onSelect}
      className={`relative cursor-pointer rounded-2xl border p-4 backdrop-blur-xl transition-all ${
        isSelected
          ? "border-primary/40 bg-primary/8 shadow-glow"
          : "border-white/10 bg-card/60 hover:border-white/20 hover:bg-card/80"
      }`}
    >
      {/* Rank + shortlist badges */}
      <div className="absolute -top-2.5 left-4 flex items-center gap-2">
        <span
          className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold ${
            rank === 1 ? "bg-amber-400 text-black"
            : rank === 2 ? "bg-slate-400 text-black"
            : rank === 3 ? "bg-amber-700 text-white"
            : "bg-white/15 text-muted-foreground"
          }`}
        >
          #{rank}
        </span>
        {p.shortlisted && (
          <span className="flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
            <Sparkles className="h-2.5 w-2.5" /> AI Shortlisted
          </span>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
        {/* Freelancer info */}
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-white">
            {f.avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold">{f.name}</span>
              {f.verified && <BadgeCheck className="h-3.5 w-3.5 text-accent" />}
            </div>
            <div className="text-xs text-muted-foreground">{f.title}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {f.rating} · ${f.hourlyRate}/hr · {p.submitted}
            </div>
          </div>
        </div>

        {/* Score ring + mini bars */}
        <div className="flex items-center gap-3">
          <ProgressRing
            value={p.overall}
            size={48}
            strokeWidth={4}
            color={p.overall >= 80 ? "primary" : p.overall >= 65 ? "accent" : "pink"}
            label="AI"
          />
          <div className="space-y-1 text-[10px]">
            <MiniBar label="Rel" value={p.relevance} />
            <MiniBar label="Cla" value={p.clarity} />
            <MiniBar label="Val" value={p.value} />
          </div>
        </div>
      </div>

      {/* Bid + timeline + deliverables */}
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
          <DollarSign className="h-3 w-3 text-neon-green" />
          <span className="font-semibold">${p.bid.toLocaleString()}</span>
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
          <Clock className="h-3 w-3 text-accent" />
          {p.timeline}
        </span>
        <span className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1">
          <Target className="h-3 w-3 text-primary" />
          {p.deliverables.length} deliverables
        </span>
      </div>

      {/* Cover letter preview */}
      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{p.coverLetter}</p>

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        <Button
          size="sm"
          disabled={isHired}
          onClick={onHire}
          className="bg-gradient-primary text-white text-xs"
        >
          {isHired ? <><CheckCircle className="mr-1 h-3 w-3" /> Hired!</> : "Hire"}
        </Button>
        <Button variant="outline" size="sm" className="border-white/10 bg-white/5 text-xs">
          Message
        </Button>
        <button
          onClick={onSelect}
          className="ml-auto flex items-center gap-1 text-xs text-muted-foreground transition hover:text-foreground"
        >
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
      <div className="h-1 w-14 rounded-full bg-white/10">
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
  proposal: p, isHired, onHire,
}: {
  proposal: ScoredProposal;
  isHired: boolean;
  onHire: () => void;
}) {
  const f = p.freelancer;

  return (
    <div className="space-y-5">
      {/* Freelancer header */}
      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-primary text-sm font-bold text-white">
          {f.avatar}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold">{f.name}</span>
            {f.verified && <BadgeCheck className="h-4 w-4 text-accent" />}
            {p.shortlisted && (
              <span className="flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-[10px] font-semibold text-accent">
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

      {/* Overall score */}
      <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
        <ProgressRing
          value={p.overall}
          size={64}
          strokeWidth={5}
          color={p.overall >= 80 ? "primary" : p.overall >= 65 ? "accent" : "pink"}
          label="Score"
        />
        <div>
          <div className="text-sm font-semibold">
            AI Score: <span className="text-gradient">{p.overall}/100</span>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {p.overall >= 85 ? "Excellent — highly recommended"
              : p.overall >= 75 ? "Good match — worth considering"
              : p.overall >= 65 ? "Partial match — some gaps"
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
            { label: "Relevance", value: p.relevance, icon: Target, desc: "Skill & experience alignment" },
            { label: "Clarity", value: p.clarity, icon: MessageSquare, desc: "Proposal quality & specificity" },
            { label: "Value for Money", value: p.value, icon: TrendingUp, desc: "Budget fit & ROI estimate" },
          ].map(({ label, value, icon: Icon, desc }) => (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {label}
                </div>
                <span className={`text-xs font-bold ${value >= 80 ? "text-neon-green" : value >= 65 ? "text-accent" : "text-amber-400"}`}>
                  {value}/100
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-white/8">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className={`h-full rounded-full ${value >= 80 ? "bg-gradient-primary" : value >= 65 ? "bg-accent" : "bg-amber-400"}`}
                />
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI reasoning */}
      <div className="rounded-xl border border-primary/20 bg-primary/8 p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Sparkles className="h-3 w-3" /> AI Recommendation
        </div>
        <p className="text-xs leading-relaxed text-foreground/80">{p.aiNote}</p>
      </div>

      {/* Cover letter */}
      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Cover Letter
        </div>
        <p className="text-xs leading-relaxed text-foreground/80">{p.coverLetter}</p>
      </div>

      {/* Deliverables */}
      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Deliverables
        </div>
        <ul className="space-y-1.5">
          {p.deliverables.map((d) => (
            <li key={d} className="flex items-center gap-2 text-xs text-foreground/80">
              <CheckCircle className="h-3 w-3 shrink-0 text-neon-green" />
              {d}
            </li>
          ))}
        </ul>
      </div>

      {/* Bid + timeline */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-lg font-bold text-gradient">${p.bid.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground">Fixed Bid</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-lg font-bold">{p.timeline}</div>
          <div className="text-xs text-muted-foreground">Timeline</div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          className="flex-1 bg-gradient-primary text-white"
          disabled={isHired}
          onClick={onHire}
        >
          {isHired ? <><CheckCircle className="mr-2 h-4 w-4" /> Hired!</> : "Hire Freelancer"}
        </Button>
        <Button variant="outline" className="border-white/10 bg-white/5">
          <MessageSquare className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
