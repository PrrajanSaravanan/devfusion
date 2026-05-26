import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Sparkles, Plus, ExternalLink, Github, Pencil, Trash2, X, Save, BarChart3, Check, Loader2, AlertTriangle, Info } from "lucide-react";
import { useAIPortfolioReview, useMyPortfolio, useCreatePortfolioItem, useUpdatePortfolioItem, useDeletePortfolioItem } from "@/hooks/useApi";
import { ProgressRing } from "@/components/ui/ProgressRing";

type PortfolioProject = {
  id: string;
  title: string;
  description: string;
  image: string;
  tech: string[];
  category: string;
  aiScore: number;
  liveUrl?: string;
  githubUrl?: string;
};

type AISuggestion = { tip: string; impact: string; severity: "high" | "medium" | "low" };

function analyzePortfolio(projects: PortfolioProject[]): AISuggestion[] {
  const suggestions: AISuggestion[] = [];

  const shortDesc = projects.filter((p) => p.description.length < 100);
  if (shortDesc.length > 0) {
    suggestions.push({
      tip: shortDesc.length === projects.length
        ? `All ${projects.length} descriptions are under 100 characters — add detail, context, and impact to each`
        : `${shortDesc.length} description${shortDesc.length > 1 ? "s are" : " is"} too short: ${shortDesc.map((p) => `"${p.title}"`).join(", ")}`,
      impact: "+12 pts",
      severity: "high",
    });
  }

  const noMetrics = projects.filter((p) => !/\d+[%×xk]|\d+\s*(users|clients|hours|days|weeks|ms)/i.test(p.description));
  if (noMetrics.length > 0) {
    const named = noMetrics.slice(0, 2).map((p) => `"${p.title}"`).join(" and ");
    suggestions.push({
      tip: `Add measurable outcomes to ${named} (e.g. '40% faster load', '10k users', '2× ROI')`,
      impact: "+9 pts",
      severity: "high",
    });
  }

  const noLive = projects.filter((p) => !p.liveUrl || p.liveUrl === "#" || p.liveUrl === "");
  if (noLive.length > 0) {
    suggestions.push({
      tip: `Missing live links in ${noLive.length} project${noLive.length > 1 ? "s" : ""} — replace placeholder URLs so clients can explore your work`,
      impact: "+6 pts",
      severity: "medium",
    });
  }

  suggestions.push({
    tip: "Request testimonials from your last 3 completed clients to strengthen social proof",
    impact: "+7 pts",
    severity: "medium",
  });

  return suggestions.slice(0, 4);
}

const CATEGORIES = ["All", "Engineering", "Design", "AI/ML", "Marketing"];
const CATEGORY_OPTIONS = ["Engineering", "Design", "AI/ML", "Marketing"];

const AI_SCORES = [
  { label: "Project Diversity", score: 96, status: "great" },
  { label: "Impact Statements", score: 78, status: "ok" },
  { label: "Recency", score: 92, status: "great" },
  { label: "SEO Optimization", score: 61, status: "needs-work" },
  { label: "Case Studies", score: 85, status: "good" },
  { label: "Client Testimonials", score: 70, status: "ok" },
];

function makeEmpty(): PortfolioProject {
  return {
    id: `pp${Date.now()}`,
    title: "",
    description: "",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
    tech: [],
    category: "Engineering",
    aiScore: 0,
    liveUrl: "",
    githubUrl: "",
  };
}

export const Route = createFileRoute("/dashboard/portfolio")({
  head: () => ({ meta: [{ title: "Portfolio — TalentStage" }] }),
  component: Portfolio,
});

function Portfolio() {
  const [filter, setFilter] = useState("All");
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newProject, setNewProject] = useState<PortfolioProject>(makeEmpty);
  const [showAIDetail, setShowAIDetail] = useState(false);
  const [aiReviewing, setAiReviewing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[] | null>(null);

  const { data: apiPortfolio } = useMyPortfolio();
  const createItem = useCreatePortfolioItem();
  const updateItem = useUpdatePortfolioItem();
  const deleteItem = useDeletePortfolioItem();
  const aiReviewMutation = useAIPortfolioReview();

  const projects: PortfolioProject[] = (apiPortfolio ?? []).map((p) => ({
    id: p._id,
    title: p.title,
    description: p.description,
    image: p.image,
    tech: p.tech,
    category: p.category,
    aiScore: p.aiScore ?? 80,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
  }));

  const runAIReview = async () => {
    setAiReviewing(true);
    try {
      const result = await aiReviewMutation.mutateAsync();
      if (result?.suggestions?.length) {
        setAiSuggestions(result.suggestions as AISuggestion[]);
      } else {
        setAiSuggestions(analyzePortfolio(projects));
      }
    } catch {
      setAiSuggestions(analyzePortfolio(projects));
    }
    setAiReviewing(false);
  };

  const filtered = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  const startEdit = (p: PortfolioProject) => {
    setIsAdding(false);
    setEditingProject({ ...p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveEdit = () => {
    if (!editingProject) return;
    updateItem.mutate({ id: editingProject.id, data: editingProject }, {
      onSuccess: () => setEditingProject(null),
    });
  };

  const deleteProject = (id: string) => {
    if (editingProject?.id === id) setEditingProject(null);
    deleteItem.mutate(id);
  };

  const startAdd = () => {
    setEditingProject(null);
    setNewProject(makeEmpty());
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveAdd = () => {
    if (!newProject.title.trim()) return;
    createItem.mutate(newProject, {
      onSuccess: () => setIsAdding(false),
    });
  };

  return (
    <DashboardShell variant="freelancer" title="My Portfolio" subtitle="Showcase your best work to attract premium clients.">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                filter === c
                  ? "bg-gradient-primary text-white shadow-glow"
                  : "border border-border bg-gray-50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          onClick={startAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-4 py-2 text-xs font-semibold text-white shadow-glow hover:opacity-90 transition"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </button>
      </div>

      {/* AI Portfolio Score banner */}
      <div className="mb-6 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/12 to-accent/8 p-4 ">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-accent" />
            <div>
              <div className="text-sm font-semibold">
                AI Portfolio Score: <span className="text-gradient">94/100</span>
              </div>
              <div className="text-xs text-muted-foreground">Your portfolio is in the top 6% of Full-Stack Engineers</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex gap-3 text-xs">
              {[["Diversity", "A+"], ["Recency", "A"], ["Impact", "A+"]].map(([k, v]) => (
                <div key={k} className="text-center rounded-xl border border-border bg-gray-50 px-3 py-2">
                  <div className="font-bold text-gradient">{v}</div>
                  <div className="text-muted-foreground">{k}</div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setShowAIDetail((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent/20 transition"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {showAIDetail ? "Hide" : "Full Analysis"}
            </button>
          </div>
        </div>

        {/* AI Review button + results */}
        <div className="mt-3">
          {!aiSuggestions ? (
            <button
              onClick={runAIReview}
              disabled={aiReviewing}
              className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent/20 disabled:opacity-50"
            >
              {aiReviewing ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Analysing portfolio…</>
              ) : (
                <><Sparkles className="h-3.5 w-3.5" /> Run AI Portfolio Review</>
              )}
            </button>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid gap-2 sm:grid-cols-2"
              >
                {aiSuggestions.map(({ tip, impact, severity }) => (
                  <div
                    key={tip}
                    className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
                      severity === "high"
                        ? "border-destructive/25 bg-destructive/8"
                        : severity === "medium"
                        ? "border-amber-500/25 bg-amber-500/8"
                        : "border-border bg-gray-50"
                    }`}
                  >
                    {severity === "high" ? (
                      <AlertTriangle className="h-3 w-3 mt-0.5 shrink-0 text-destructive" />
                    ) : severity === "medium" ? (
                      <Sparkles className="h-3 w-3 mt-0.5 shrink-0 text-amber-400" />
                    ) : (
                      <Info className="h-3 w-3 mt-0.5 shrink-0 text-accent" />
                    )}
                    <span className="flex-1 text-muted-foreground">{tip}</span>
                    <span className="shrink-0 font-bold text-neon-green">{impact}</span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Detailed analysis */}
        <AnimatePresence>
          {showAIDetail && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {AI_SCORES.map(({ label, score, status }) => (
                  <div key={label} className="rounded-xl border border-border bg-gray-50 p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium">{label}</span>
                      <span
                        className={`text-xs font-bold ${
                          status === "great"
                            ? "text-neon-green"
                            : status === "good"
                            ? "text-accent"
                            : status === "ok"
                            ? "text-amber-400"
                            : "text-destructive"
                        }`}
                      >
                        {score}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-gray-50">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          status === "great" || status === "good"
                            ? "bg-gradient-primary"
                            : status === "ok"
                            ? "bg-amber-400"
                            : "bg-destructive"
                        }`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 justify-center">
                <ProgressRing value={94} size={64} strokeWidth={5} color="primary" label="Health" />
                <div className="text-xs text-muted-foreground">
                  <div className="font-semibold text-neon-green">Excellent</div>
                  Top 6% in your category — 20 pts from perfect score
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 rounded-2xl border border-primary/30 bg-card/70 p-5 "
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold">New Portfolio Project</span>
              </div>
              <button onClick={() => setIsAdding(false)}>
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground transition" />
              </button>
            </div>
            <ProjectForm
              key={newProject.id}
              project={newProject}
              onChange={setNewProject}
              onSave={saveAdd}
              onCancel={() => setIsAdding(false)}
              saveLabel="Add to Portfolio"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit form */}
      <AnimatePresence>
        {editingProject && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 rounded-2xl border border-accent/30 bg-card/70 p-5 "
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-accent" />
                <span className="text-sm font-semibold">Edit Project</span>
                <span className="text-xs text-muted-foreground">— {editingProject.title || "Untitled"}</span>
              </div>
              <button onClick={() => setEditingProject(null)}>
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground transition" />
              </button>
            </div>
            <ProjectForm
              key={editingProject.id}
              project={editingProject}
              onChange={setEditingProject}
              onSave={saveEdit}
              onCancel={() => setEditingProject(null)}
              saveLabel="Save Changes"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project grid */}
      <div className="grid gap-5 sm:grid-cols-2">
        {filtered.map((proj, i) => (
          <motion.div
            key={proj.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={`group relative overflow-hidden rounded-2xl border bg-white  shadow-card transition ${
              editingProject?.id === proj.id
                ? "border-accent/40 ring-1 ring-accent/20"
                : "border-border hover:border-primary/30 hover:shadow-glow"
            }`}
          >
            {/* Thumbnail */}
            <div className="relative h-48 overflow-hidden">
              <img
                src={proj.image}
                alt={proj.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />

              <div className="absolute top-3 left-3">
                <span className="rounded-full bg-background/80 border border-border px-2.5 py-1 text-[10px] font-semibold backdrop-blur">
                  {proj.category}
                </span>
              </div>

              <div className="absolute top-3 right-3">
                <span className="rounded-full bg-primary/20 border border-primary/40 px-2.5 py-1 text-[10px] font-bold text-primary backdrop-blur">
                  AI {proj.aiScore}/100
                </span>
              </div>

              {/* Hover action buttons */}
              <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 transition-all duration-300 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0">
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-background/90 border border-border text-foreground hover:text-primary transition backdrop-blur"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    className="grid h-8 w-8 place-items-center rounded-lg bg-background/90 border border-border text-foreground hover:text-primary transition backdrop-blur"
                  >
                    <Github className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  onClick={() => startEdit(proj)}
                  className="grid h-8 w-8 place-items-center rounded-lg bg-background/90 border border-accent/30 text-accent hover:bg-accent/20 transition backdrop-blur"
                  title="Edit project"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => deleteProject(proj.id)}
                  className="grid h-8 w-8 place-items-center rounded-lg bg-background/90 border border-destructive/30 text-destructive hover:bg-destructive/20 transition backdrop-blur"
                  title="Delete project"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-semibold font-display">{proj.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{proj.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {proj.tech.map((t) => (
                  <span key={t} className="skill-tag">
                    {t}
                  </span>
                ))}
              </div>
              {/* Edit indicator */}
              {editingProject?.id === proj.id && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-accent font-medium">
                  <Pencil className="h-3 w-3" /> Editing above
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {/* Add new card — only when not adding */}
        {!isAdding && (
          <motion.button
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={startAdd}
            className="group rounded-2xl border-2 border-dashed border-border bg-white/3 p-8 flex flex-col items-center justify-center gap-3 text-muted-foreground hover:border-primary/30 hover:text-primary transition min-h-[240px]"
          >
            <Plus className="h-8 w-8 opacity-40 group-hover:opacity-100 transition" />
            <div className="text-sm font-medium">Add portfolio project</div>
            <div className="text-xs opacity-70">Click to add title, description, links & tech stack</div>
          </motion.button>
        )}
      </div>
    </DashboardShell>
  );
}

function ProjectForm({
  project,
  onChange,
  onSave,
  onCancel,
  saveLabel = "Save",
}: {
  project: PortfolioProject;
  onChange: (p: PortfolioProject) => void;
  onSave: () => void;
  onCancel: () => void;
  saveLabel?: string;
}) {
  const [techInput, setTechInput] = useState(project.tech.join(", "));

  const set = (key: keyof PortfolioProject, val: string) =>
    onChange({ ...project, [key]: val } as PortfolioProject);

  const handleTech = (val: string) => {
    setTechInput(val);
    onChange({ ...project, tech: val.split(",").map((t) => t.trim()).filter(Boolean) });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* Title */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
          Project Title <span className="text-destructive">*</span>
        </label>
        <input
          value={project.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="e.g. E-commerce Platform, AI Dashboard…"
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground"
        />
      </div>

      {/* Description */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">Description</label>
        <textarea
          value={project.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Describe what you built and the measurable impact it had…"
          rows={3}
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 resize-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">Category</label>
        <select
          value={project.category}
          onChange={(e) => set("category", e.target.value)}
          className="w-full rounded-xl border border-border bg-[hsl(var(--card))] px-3 py-2.5 text-sm outline-none focus:border-primary/40"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Tech stack */}
      <div>
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
          Tech / Tools <span className="text-muted-foreground/60">(comma-separated)</span>
        </label>
        <input
          value={techInput}
          onChange={(e) => handleTech(e.target.value)}
          placeholder="React, TypeScript, Node.js…"
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 placeholder:text-muted-foreground"
        />
        {project.tech.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {project.tech.map((t) => (
              <span key={t} className="skill-tag text-[10px]">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Live URL */}
      <div>
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">Live URL</label>
        <input
          value={project.liveUrl ?? ""}
          onChange={(e) => set("liveUrl", e.target.value)}
          placeholder="https://…"
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 placeholder:text-muted-foreground"
        />
      </div>

      {/* GitHub URL */}
      <div>
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">GitHub URL</label>
        <input
          value={project.githubUrl ?? ""}
          onChange={(e) => set("githubUrl", e.target.value)}
          placeholder="https://github.com/…"
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 placeholder:text-muted-foreground"
        />
      </div>

      {/* Image URL */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
          Cover Image URL <span className="text-muted-foreground/60">(Unsplash or any public image)</span>
        </label>
        <input
          value={project.image}
          onChange={(e) => set("image", e.target.value)}
          placeholder="https://images.unsplash.com/…"
          className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-primary/40 placeholder:text-muted-foreground"
        />
      </div>

      {/* Actions */}
      <div className="sm:col-span-2 flex justify-end gap-3 pt-1">
        <button
          onClick={onCancel}
          className="rounded-xl border border-border bg-gray-50 px-4 py-2 text-sm font-medium transition hover:bg-purple-50"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={!project.title.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save className="h-4 w-4" />
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
