import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAIMatch, useCreateProject, useFreelancers } from "@/hooks/useApi";
import { ProgressRing } from "@/components/ui/ProgressRing";
import {
  Sparkles, BrainCircuit, Check, Star, BadgeCheck,
  Zap, Clock, DollarSign, Users, ChevronRight,
  ArrowLeft, Send, Loader2, Target, BarChart3, Lightbulb,
} from "lucide-react";

export const Route = createFileRoute("/client/post")({
  head: () => ({ meta: [{ title: "Post a project — TalentStage" }] }),
  component: PostProject,
});

// ── Types ─────────────────────────────────────────────────────────────────────

type ScopingResult = {
  deliverables: string[];
  timeline: string;
  budgetRange: string;
  skills: string[];
  teamSize: string;
  complexity: "Low" | "Medium" | "High";
};

type FreelancerBase = {
  id: string;
  name: string;
  title: string;
  avatar: string;
  rating: number;
  reviews: number;
  hourlyRate: number;
  skills: string[];
  match: number;
  verified: boolean;
  available: boolean;
  location: string;
  bio: string;
  completedProjects: number;
};

type MatchedFreelancer = FreelancerBase & {
  matchScore: number;
  skillsScore: number;
  qualityScore: number;
  matchedSkills: string[];
  reasons: string[];
};

// ── AI Scoping Assistant ───────────────────────────────────────────────────────

function generateScopingResult(title: string, description: string, skills: string): ScopingResult {
  const text = [title, description, skills].join(" ").toLowerCase();

  const isMobile   = /mobile|ios|android|react native|flutter|app store/.test(text);
  const isAIData   = /(ai|ml|llm|openai|gpt|langchain|rag).*(dashboard|analytic|chart)/.test(text) || /(dashboard|analytic).*(ai|ml|llm)/.test(text);
  const isAI       = /ai|ml|llm|chatbot|rag|gpt|langchain|openai|machine learning|embedding|vector/.test(text);
  const isData     = /dashboard|analytics|chart|metrics|reporting|insights|visualization/.test(text);
  const isDesign   = /design|brand|figma|logo|ui|ux|identity|motion|illustration/.test(text);
  const isBackend  = /api|backend|server|database|microservice|devops|kubernetes|docker/.test(text);
  const isEcommerce = /ecommerce|shop|store|cart|checkout|payment|marketplace/.test(text);

  if (isAIData) return {
    deliverables: ["AI analytics dashboard", "Data ingestion pipeline", "LLM insights API", "Interactive chart suite", "Role-based access control"],
    timeline: "6–8 weeks", budgetRange: "$12k–$20k", teamSize: "2–3 engineers",
    skills: ["Next.js", "Python", "OpenAI API", "Recharts", "PostgreSQL"],
    complexity: "High",
  };
  if (isMobile) return {
    deliverables: ["iOS app (Swift / React Native)", "Android app", "Backend REST API", "Push notifications", "Admin panel"],
    timeline: "10–14 weeks", budgetRange: "$18k–$32k", teamSize: "2–4 engineers",
    skills: ["React Native", "Node.js", "Firebase", "TypeScript"],
    complexity: "High",
  };
  if (isAI) return {
    deliverables: ["AI model / pipeline", "REST/streaming API", "Frontend chat UI", "Eval harness", "Deployment + docs"],
    timeline: "6–10 weeks", budgetRange: "$14k–$24k", teamSize: "2–3 engineers",
    skills: ["Python", "LangChain", "FastAPI", "TypeScript", "Pinecone"],
    complexity: "High",
  };
  if (isData) return {
    deliverables: ["Dashboard UI", "Data models", "Charts & filters", "CSV/PDF export", "Role-based access"],
    timeline: "5–7 weeks", budgetRange: "$9k–$15k", teamSize: "1–2 engineers",
    skills: ["React", "TypeScript", "Recharts", "PostgreSQL"],
    complexity: "Medium",
  };
  if (isDesign) return {
    deliverables: ["Logo & brand identity", "Brand guidelines (PDF)", "Design tokens", "Figma component library", "Motion assets"],
    timeline: "3–5 weeks", budgetRange: "$5k–$10k", teamSize: "1 designer",
    skills: ["Figma", "After Effects", "Design Systems"],
    complexity: "Medium",
  };
  if (isEcommerce) return {
    deliverables: ["Product catalogue", "Cart & checkout", "Payment integration", "Order management", "Admin dashboard"],
    timeline: "8–12 weeks", budgetRange: "$15k–$28k", teamSize: "2–3 engineers",
    skills: ["React", "Node.js", "Stripe", "PostgreSQL"],
    complexity: "High",
  };
  if (isBackend) return {
    deliverables: ["REST/GraphQL API", "Database schema", "Auth + RBAC", "API documentation", "CI/CD pipeline"],
    timeline: "4–6 weeks", budgetRange: "$8k–$14k", teamSize: "1–2 engineers",
    skills: ["Node.js", "PostgreSQL", "Docker", "TypeScript"],
    complexity: "Medium",
  };
  return {
    deliverables: ["Web application", "Backend API", "Database + migrations", "Authentication", "Deployment"],
    timeline: "6–8 weeks", budgetRange: "$10k–$18k", teamSize: "1–2 engineers",
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    complexity: "Medium",
  };
}

// ── AI Freelancer Matching ────────────────────────────────────────────────────

function computeMatches(freels: FreelancerBase[], skills: string): MatchedFreelancer[] {
  const reqSkills = skills
    .split(/[,\s]+/)
    .map((s) => s.toLowerCase().trim())
    .filter(Boolean);

  return freels
    .map((f) => {
      const matchedSkills = f.skills.filter((s) =>
        reqSkills.some(
          (r) => s.toLowerCase().includes(r) || r.includes(s.toLowerCase())
        )
      );
      const skillsScore =
        reqSkills.length > 0
          ? Math.round(Math.min((matchedSkills.length / reqSkills.length) * 100, 100))
          : 62;
      const qualityScore = f.match;
      const ratingScore = Math.round((f.rating - 4.0) * 100);
      const matchScore = Math.min(
        Math.round(skillsScore * 0.45 + qualityScore * 0.30 + ratingScore * 0.25),
        99
      );

      const reasons: string[] = [];
      if (matchedSkills.length > 0 && reqSkills.length > 0)
        reasons.push(`${matchedSkills.length}/${reqSkills.length} required skills`);
      else reasons.push(`${f.skills.length} relevant skills`);
      reasons.push(`${f.rating}★ · ${f.reviews} reviews`);
      if (f.verified) reasons.push("AI-verified skills");
      reasons.push(`${f.completedProjects} projects completed`);

      return { ...f, matchScore, skillsScore, qualityScore, matchedSkills, reasons };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}

// ── Main Component ─────────────────────────────────────────────────────────────

function PostProject() {
  const [step, setStep] = useState<"form" | "matching">("form");

  // Form fields
  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget]         = useState("");
  const [deadline, setDeadline]     = useState("");
  const [skills, setSkills]         = useState("");
  const [projectType, setProjectType] = useState<"Fixed" | "Hourly">("Fixed");

  // Scoping state
  const [scopingLoading, setScopingLoading] = useState(false);
  const [scopingResult, setScopingResult] = useState<ScopingResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Matching state
  const [matchLoading, setMatchLoading] = useState(false);
  const [matches, setMatches] = useState<MatchedFreelancer[]>([]);

  const aiMatch = useAIMatch();
  const createProject = useCreateProject();
  const { data: apiFreelancers } = useFreelancers();

  // Auto-run scoping when description is long enough
  useEffect(() => {
    if (description.length < 15) { setScopingResult(null); return; }
    clearTimeout(timerRef.current);
    setScopingLoading(true);
    timerRef.current = setTimeout(() => {
      setScopingResult(generateScopingResult(title, description, skills));
      setScopingLoading(false);
    }, 1300);
    return () => clearTimeout(timerRef.current);
  }, [title, description, skills]);

  const handleApply = () => {
    if (!scopingResult) return;
    if (!skills.trim()) setSkills(scopingResult.skills.join(", "));
    if (!budget.trim()) setBudget(scopingResult.budgetRange);
    if (!deadline.trim()) setDeadline(scopingResult.timeline);
  };

  const handlePublish = async () => {
    if (!title.trim()) return;
    setStep("matching");
    setMatchLoading(true);
    try {
      // Post project to backend (best-effort)
      await createProject.mutateAsync({
        title, description, budget,
        deadline: deadline || "TBD",
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        type: projectType,
        complexity: scopingResult?.complexity ?? "Medium",
        category: "Engineering",
      } as any).catch(() => null);

      const localFreelancers: FreelancerBase[] = (apiFreelancers ?? []).map((f) => ({
        id: f._id,
        name: f.name,
        title: f.title,
        avatar: f.avatar,
        rating: f.rating,
        reviews: f.reviews,
        hourlyRate: f.hourlyRate,
        skills: f.topSkills,
        match: f.match,
        verified: f.isVerified,
        available: f.available,
        location: f.location,
        bio: f.bio,
        completedProjects: f.completedProjects,
      }));

      // Try real AI match; fall back to local computation
      const apiResult = await aiMatch.mutateAsync({ skills, description }).catch(() => null);
      if (apiResult?.matches?.length) {
        setMatches(apiResult.matches.map((f: any) => ({
          id: f._id,
          name: f.name,
          title: f.title,
          avatar: f.avatar,
          rating: f.rating,
          reviews: f.reviews,
          hourlyRate: f.hourlyRate,
          skills: f.topSkills ?? [],
          match: f.match ?? 85,
          verified: f.isVerified ?? false,
          available: f.available ?? true,
          location: f.location ?? "",
          bio: f.bio ?? "",
          completedProjects: f.completedProjects ?? 0,
          matchScore: f.match ?? 85,
          skillsScore: f.match ?? 85,
          qualityScore: f.rating ? Math.round(f.rating * 18) : 80,
          matchedSkills: (f.topSkills ?? []).slice(0, 3),
          reasons: ["Strong skill match", "High rating", "Available now"],
        })));
      } else {
        setMatches(computeMatches(localFreelancers, skills));
      }
    } catch {
      setMatches(computeMatches((apiFreelancers ?? []).map((f) => ({
        id: f._id, name: f.name, title: f.title, avatar: f.avatar,
        rating: f.rating, reviews: f.reviews, hourlyRate: f.hourlyRate,
        skills: f.topSkills, match: f.match, verified: f.isVerified,
        available: f.available, location: f.location, bio: f.bio,
        completedProjects: f.completedProjects,
      })), skills));
    }
    setMatchLoading(false);
  };

  return (
    <DashboardShell
      variant="client"
      title="Post a project"
      subtitle="Describe the outcome — AI scopes the rest and finds your best matches."
    >
      <AnimatePresence mode="wait">
        {step === "form" ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid gap-5 lg:grid-cols-[1fr_360px]"
          >
            {/* ── Left: Form ──────────────────────────────────────────── */}
            <div className="space-y-5 rounded-2xl border border-border bg-white p-6 ">
              {/* Title */}
              <Field label="Project title">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Build an AI dashboard for analytics SaaS"
                  className="input-base"
                />
              </Field>

              {/* Description */}
              <Field label="Describe the outcome">
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does success look like? The more detail you give, the better AI can scope and match freelancers…"
                  className="input-base resize-none"
                />
                {description.length > 0 && (
                  <p className="mt-1 text-[10px] text-muted-foreground text-right">
                    {description.length} chars{description.length >= 15 && " · AI scoping active"}
                  </p>
                )}
              </Field>

              {/* Budget + Deadline */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Budget">
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-[#f9f8ff] px-3 py-2 transition focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
                    <DollarSign className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="$8k–$12k"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                </Field>
                <Field label="Deadline / Duration">
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-[#f9f8ff] px-3 py-2 transition focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10">
                    <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      placeholder="6 weeks"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />
                  </div>
                </Field>
              </div>

              {/* Skills */}
              <Field label="Required skills">
                <input
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="Next.js, TypeScript, Recharts, Python…"
                  className="input-base"
                />
                {skills && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                      <span key={s} className="skill-tag text-[11px]">{s}</span>
                    ))}
                  </div>
                )}
              </Field>

              {/* Project type */}
              <Field label="Project type">
                <div className="flex gap-2">
                  {(["Fixed", "Hourly"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setProjectType(t)}
                      className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                        projectType === t
                          ? "bg-gradient-primary text-white shadow-glow"
                          : "border border-border bg-gray-50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Field>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={handlePublish}
                  disabled={!title.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-6 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Zap className="h-4 w-4" />
                  Publish & Find Matches
                </button>
                <button className="rounded-xl border border-border bg-gray-50 px-4 py-2.5 text-sm font-medium hover:bg-purple-50 transition">
                  Save draft
                </button>
              </div>
            </div>

            {/* ── Right: AI Project Scoping ────────────────────────── */}
            <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/12 via-card/60 to-accent/10 p-5  h-fit sticky top-6">
              <div className="flex items-center gap-2 mb-1">
                <BrainCircuit className="h-4 w-4 text-accent" />
                <span className="text-sm font-semibold">AI Project Scoping</span>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Auto-generated as you type. Describes a complete project brief.
              </p>

              {!description || description.length < 15 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-muted-foreground/60">
                  <Lightbulb className="h-10 w-10 mb-2 opacity-30" />
                  <p className="text-xs">Start typing your project description to activate AI scoping.</p>
                </div>
              ) : scopingLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="h-8 w-8 rounded-full border-2 border-primary/30 border-t-primary"
                  />
                  <p className="text-xs text-muted-foreground">AI is analyzing your project…</p>
                </div>
              ) : scopingResult ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  {/* Complexity */}
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="text-muted-foreground">Complexity</span>
                    <span className={`rounded-full px-2.5 py-0.5 font-bold border text-[10px] ${
                      scopingResult.complexity === "High"
                        ? "bg-destructive/10 border-destructive/30 text-destructive"
                        : scopingResult.complexity === "Medium"
                        ? "bg-amber-400/10 border-amber-400/30 text-amber-400"
                        : "bg-neon-green/10 border-neon-green/30 text-neon-green"
                    }`}>
                      {scopingResult.complexity}
                    </span>
                  </div>

                  {[
                    { k: "📋 Deliverables", v: scopingResult.deliverables.join(", ") },
                    { k: "⏱ Timeline", v: scopingResult.timeline },
                    { k: "💰 Budget Range", v: scopingResult.budgetRange },
                    { k: "👥 Team Size", v: scopingResult.teamSize },
                  ].map(({ k, v }) => (
                    <div key={k} className="rounded-xl border border-border bg-gray-50 p-3">
                      <div className="text-[10px] font-semibold text-accent mb-1">{k}</div>
                      <div className="text-xs text-foreground/90">{v}</div>
                    </div>
                  ))}

                  {/* Recommended skills */}
                  <div className="rounded-xl border border-border bg-gray-50 p-3">
                    <div className="text-[10px] font-semibold text-accent mb-1.5">⚡ Recommended Skills</div>
                    <div className="flex flex-wrap gap-1">
                      {scopingResult.skills.map((s) => (
                        <span key={s} className="skill-tag text-[10px]">{s}</span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleApply}
                    className="w-full rounded-xl bg-primary/15 border border-primary/30 py-2 text-xs font-semibold text-primary hover:bg-primary/25 transition flex items-center justify-center gap-1.5"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Apply suggestions to form
                  </button>
                </motion.div>
              ) : null}
            </div>
          </motion.div>
        ) : (
          /* ── Step 2: Smart Freelancer Match ───────────────────────── */
          <motion.div
            key="matching"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="space-y-5"
          >
            {/* Header */}
            <div className="rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/12 to-accent/8 p-5 ">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <BrainCircuit className="h-5 w-5 text-accent" />
                    <span className="font-semibold">
                      {matchLoading ? "AI is analysing your project…" : "AI found your top 5 matches"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Ranked by <strong className="text-foreground">skills match (45%)</strong>,{" "}
                    <strong className="text-foreground">portfolio quality (30%)</strong> &{" "}
                    <strong className="text-foreground">rating (25%)</strong>
                  </p>
                  {title && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      For project: <span className="text-foreground font-medium">"{title}"</span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setStep("form")}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-gray-50 px-3 py-2 text-xs font-medium hover:bg-purple-50 transition shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit project
                </button>
              </div>
            </div>

            {matchLoading ? (
              /* Loading skeleton */
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-border bg-white p-5  animate-pulse"
                    style={{ opacity: 1 - i * 0.15 }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl bg-gray-50" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-40 rounded bg-gray-50" />
                        <div className="h-3 w-56 rounded bg-gray-50" />
                        <div className="h-2.5 w-32 rounded bg-gray-50" />
                      </div>
                      <div className="h-14 w-14 rounded-full bg-gray-50" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Match results */
              <div className="space-y-3">
                {matches.map((f, i) => (
                  <motion.div
                    key={f.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`group rounded-2xl border p-5  transition hover:shadow-glow ${
                      i === 0
                        ? "border-primary/40 bg-gradient-to-r from-primary/10 to-card/60"
                        : "border-border bg-white hover:border-purple-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-start gap-4">
                      {/* Rank + avatar */}
                      <div className="relative shrink-0">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-primary flex items-center justify-center text-sm font-bold text-white shadow-glow">
                          {f.avatar}
                        </div>
                        <div className={`absolute -top-1.5 -left-1.5 h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-black text-white ${
                          i === 0 ? "bg-amber-400" : "bg-gray-500"
                        }`}>
                          #{i + 1}
                        </div>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                          <span className="font-semibold">{f.name}</span>
                          {f.verified && <BadgeCheck className="h-4 w-4 text-accent" />}
                          {i === 0 && (
                            <span className="rounded-full bg-amber-400/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                              Best Match
                            </span>
                          )}
                          {!f.available && (
                            <span className="rounded-full bg-amber-400/10 border border-amber-400/25 px-2 py-0.5 text-[10px] text-amber-400">
                              Busy
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">{f.title} · {f.location}</div>

                        {/* Matched skills */}
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {f.skills.map((s) => {
                            const isMatched = f.matchedSkills.includes(s);
                            return (
                              <span
                                key={s}
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium border ${
                                  isMatched
                                    ? "bg-neon-green/10 border-neon-green/30 text-neon-green"
                                    : "bg-gray-50 border-border text-muted-foreground"
                                }`}
                              >
                                {isMatched && <Check className="inline h-2.5 w-2.5 mr-0.5" />}
                                {s}
                              </span>
                            );
                          })}
                        </div>

                        {/* Reasons */}
                        <div className="mt-2 flex flex-wrap gap-2">
                          {f.reasons.map((r) => (
                            <span key={r} className="text-[10px] text-muted-foreground bg-gray-50 rounded-lg px-2 py-0.5">
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Score + actions */}
                      <div className="flex items-center gap-4 shrink-0">
                        {/* Score breakdown */}
                        <div className="hidden sm:flex flex-col items-end gap-1 text-[10px] text-muted-foreground">
                          {[
                            { k: "Skills", v: f.skillsScore },
                            { k: "Portfolio", v: f.qualityScore },
                          ].map(({ k, v }) => (
                            <div key={k} className="flex items-center gap-2">
                              <span>{k}</span>
                              <div className="w-20 h-1.5 rounded-full bg-gray-50">
                                <div className="h-full rounded-full bg-gradient-primary" style={{ width: `${v}%` }} />
                              </div>
                              <span className="font-bold text-foreground w-5 text-right">{v}</span>
                            </div>
                          ))}
                          <div className="flex items-center gap-2">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400 inline" />
                            <span>{f.rating}</span>
                          </div>
                        </div>

                        <ProgressRing
                          value={f.matchScore}
                          size={60}
                          strokeWidth={5}
                          color={i === 0 ? "green" : "primary"}
                          showLabel
                          label="%"
                        />

                        <div className="flex flex-col gap-2">
                          <button className="rounded-xl bg-gradient-primary px-4 py-2 text-xs font-semibold text-white shadow-glow hover:opacity-90 transition whitespace-nowrap">
                            Invite to bid
                          </button>
                          <button className="rounded-xl border border-border bg-gray-50 px-4 py-2 text-xs font-medium hover:bg-purple-50 transition whitespace-nowrap">
                            View profile
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {!matchLoading && (
              <div className="flex justify-between items-center pt-2">
                <p className="text-xs text-muted-foreground">
                  {matches.length} freelancers ranked · Project published to marketplace
                </p>
                <button className="flex items-center gap-1.5 rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition">
                  Go to Proposals
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
