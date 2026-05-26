import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardShell } from "@/components/DashboardShell";
import { User, Lock, Bell, CreditCard, Camera, Save, Code, Plus, X, Check, ShieldCheck, Clock, Play } from "lucide-react";
import { useState } from "react";
import { skills as mockSkills } from "@/data/mock";
import { AIBadge } from "@/components/ui/AIBadge";
import { ProgressRing } from "@/components/ui/ProgressRing";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// ── Types ────────────────────────────────────────────────────────────────────

type Skill = {
  name: string;
  level: string;
  verified: boolean;
  verifiedDate?: string;
  score: number | null;
};

type QuizQuestion = { q: string; opts: string[]; answer: number };

// ── Quiz question bank ────────────────────────────────────────────────────────

const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  TypeScript: [
    { q: "Which utility type makes all properties of T optional?", opts: ["Partial<T>", "Required<T>", "Readonly<T>", "Pick<T,K>"], answer: 0 },
    { q: "What does the 'infer' keyword do in conditional types?", opts: ["Extracts a type from a conditional branch", "Narrows a union type", "Creates a generic alias", "Merges two types"], answer: 0 },
    { q: "Which keyword is used for type guards in function return types?", opts: ["is", "as", "in", "keyof"], answer: 0 },
    { q: "What happens to 'never' in a union type?", opts: ["It is removed from the union", "It converts to any", "It widens to unknown", "It throws at runtime"], answer: 0 },
    { q: "Which maps over an object type's keys to produce a new type?", opts: ["Mapped types {[K in keyof T]: ...}", "Record<K,V>", "Extract<T,U>", "ReturnType<T>"], answer: 0 },
    { q: "What is the key difference between 'unknown' and 'any'?", opts: ["unknown requires type-narrowing before use", "unknown allows any operation like any", "any is stricter than unknown", "They are identical"], answer: 0 },
    { q: "Which utility type extracts the return type of a function?", opts: ["ReturnType<T>", "Parameters<T>", "ConstructorParameters<T>", "ThisType<T>"], answer: 0 },
    { q: "What does the 'satisfies' operator (TS 4.9+) do?", opts: ["Validates a value matches a type without widening the inferred type", "Asserts the type at runtime", "Creates a type alias", "Merges two interfaces"], answer: 0 },
    { q: "How are template literal types written in TypeScript?", opts: ["`${string}Suffix` as a type", '"prefix" + string', "interpolate(string)", "StringTemplate<Prefix>"], answer: 0 },
    { q: "What is a discriminated union?", opts: ["A union where members share a common literal property for narrowing", "A union of primitive types only", "A union that excludes null and undefined", "An intersection of two types"], answer: 0 },
  ],
  React: [
    { q: "Which hook is equivalent to componentDidMount?", opts: ["useEffect with []", "useState", "useRef", "useCallback"], answer: 0 },
    { q: "What is the correct way to update state based on previous value?", opts: ["setState(prev => prev + 1)", "setState(state + 1)", "setState = state + 1", "None of these"], answer: 0 },
    { q: "Which prevents a child component from re-rendering unnecessarily?", opts: ["React.memo", "useMemo", "useCallback", "useRef"], answer: 0 },
    { q: "What distinguishes useLayoutEffect from useEffect?", opts: ["Runs synchronously after DOM mutations, before paint", "Runs after the browser paints", "Only runs once", "No difference"], answer: 0 },
    { q: "Which pattern avoids prop drilling for deeply nested components?", opts: ["Context API", "useRef", "useReducer", "Component composition"], answer: 0 },
    { q: "Which hook returns a mutable container that persists across renders without causing re-renders?", opts: ["useRef", "useState", "useMemo", "useContext"], answer: 0 },
    { q: "What does the key prop in lists do?", opts: ["Helps React identify which items changed, were added, or removed", "Sets the element ID", "Defines the render order", "Prevents re-mounting"], answer: 0 },
    { q: "What is React.lazy() used for?", opts: ["Code-splitting by dynamically importing a component", "Delaying component mount", "Debouncing state updates", "Lazy-evaluating expensive computations"], answer: 0 },
    { q: "When should you prefer useReducer over useState?", opts: ["When state logic is complex or next state depends on multiple sub-values", "Always, for better performance", "Only in class components", "When state is a primitive"], answer: 0 },
    { q: "What is the purpose of React.StrictMode?", opts: ["Double-invokes lifecycle methods in dev to surface side-effect bugs", "Enables strict TypeScript checking", "Adds runtime prop-type validation", "Prevents unsafe DOM mutations"], answer: 0 },
  ],
  "Next.js": [
    { q: "Which function fetches data at build time in Next.js?", opts: ["getStaticProps", "getServerSideProps", "useEffect", "getInitialProps"], answer: 0 },
    { q: "What does the App Router use for server-side data fetching?", opts: ["async Server Components", "getServerSideProps", "SWR", "React Query"], answer: 0 },
    { q: "Which file defines the root layout in Next.js App Router?", opts: ["app/layout.tsx", "pages/_app.tsx", "app/page.tsx", "src/root.tsx"], answer: 0 },
    { q: "What is the purpose of next/image?", opts: ["Automatic optimization and lazy loading", "SVG rendering", "Icon library", "CSS-in-JS"], answer: 0 },
    { q: "Which directive marks a component as client-side in App Router?", opts: ["'use client'", "'use server'", "export client", "#client"], answer: 0 },
    { q: "What is Incremental Static Regeneration (ISR)?", opts: ["Re-building specific pages in the background after a revalidate interval", "Hydrating static HTML client-side", "Fetching all pages at build time", "A client-side caching strategy"], answer: 0 },
    { q: "What does 'use server' enable in Next.js App Router?", opts: ["Server Actions — functions that execute on the server callable from the client", "SSR for all components", "Node.js-only modules in the browser", "Disables client components"], answer: 0 },
    { q: "What is the role of next/link?", opts: ["Client-side navigation with prefetching for faster transitions", "Creates anchor tags with external URLs", "Manages SEO meta tags", "Wraps anchor tags for analytics"], answer: 0 },
    { q: "How do dynamic route segments work in the App Router?", opts: ["Folder in square brackets [slug] creates params.slug", "Using a query string parameter", "Defined in next.config.js", "Using getServerSideProps with context.params"], answer: 0 },
    { q: "What is the purpose of middleware in Next.js?", opts: ["Runs code before a request completes — used for auth, redirects, rewrites", "Manages Redux state between pages", "Pre-loads all API routes", "Handles error boundaries"], answer: 0 },
  ],
  Python: [
    { q: "Which keyword is used to define a generator function?", opts: ["yield", "return", "async", "lambda"], answer: 0 },
    { q: "What is the time complexity of dictionary lookup in Python?", opts: ["O(1) average", "O(log n)", "O(n)", "O(n²)"], answer: 0 },
    { q: "Which module provides the GIL-free alternative for CPU-bound tasks?", opts: ["multiprocessing", "threading", "asyncio", "concurrent.futures"], answer: 0 },
    { q: "What does the walrus operator ':=' do?", opts: ["Assigns and returns a value in an expression", "Slices a list", "Compares equality", "Creates a dict"], answer: 0 },
    { q: "Which dunder method enables the 'with' statement on a class?", opts: ["__enter__ / __exit__", "__init__", "__call__", "__repr__"], answer: 0 },
    { q: "What is a Python decorator?", opts: ["A function that wraps another function to extend its behaviour", "A CSS-like style annotation", "A data class attribute", "A module-level constant"], answer: 0 },
    { q: "What is the difference between a list comprehension and a generator expression?", opts: ["Generators are lazy and memory-efficient; list comprehensions are eager", "No difference in practice", "List comprehensions are lazy; generators are eager", "Generators support indexing; lists do not"], answer: 0 },
    { q: "What is the Global Interpreter Lock (GIL)?", opts: ["A mutex ensuring only one thread executes Python bytecode at a time", "A garbage collector mechanism", "A module-level import lock", "An async event loop restriction"], answer: 0 },
    { q: "What does functools.lru_cache do?", opts: ["Caches function return values keyed by arguments to avoid redundant computation", "Runs the function on a background thread", "Serializes function calls", "Memoizes class method definitions"], answer: 0 },
    { q: "How does Python's 'with' statement work?", opts: ["Calls __enter__ on entry and __exit__ on exit, ensuring cleanup", "Runs the block in a separate thread", "Catches all exceptions inside the block", "Creates a local variable scope"], answer: 0 },
  ],
};

const GENERIC_QUESTIONS: QuizQuestion[] = [
  { q: "Which principle states each module should have a single reason to change?", opts: ["Single Responsibility Principle", "Open/Closed Principle", "DRY", "YAGNI"], answer: 0 },
  { q: "Which data structure gives O(1) average-case lookup?", opts: ["Hash Map", "Linked List", "Binary Search Tree", "Stack"], answer: 0 },
  { q: "What does 'idempotent' mean in the context of API design?", opts: ["Same result no matter how many times called", "Runs only once", "Requires authentication", "Returns no body"], answer: 0 },
  { q: "Which testing strategy verifies units in isolation?", opts: ["Unit testing", "Integration testing", "End-to-end testing", "Load testing"], answer: 0 },
  { q: "What is the purpose of dependency injection?", opts: ["Decouple object creation from its use", "Inject CSS at runtime", "Speed up tests", "Manage global state"], answer: 0 },
  { q: "What does SOLID stand for in software design?", opts: ["Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion", "Simple, Open, Lean, Incremental, Documented", "Scalable, Object-oriented, Layered, Integrated, Distributed", "Sequential, Observable, Linked, Immutable, Deterministic"], answer: 0 },
  { q: "What is the CAP theorem?", opts: ["A distributed system can guarantee at most 2 of: Consistency, Availability, Partition tolerance", "CPU, Async, and Parallelism tradeoffs", "Compression, Authentication, Permissions", "Caching, Aggregation, Persistence"], answer: 0 },
  { q: "Which HTTP method is both safe and idempotent?", opts: ["GET", "POST", "DELETE", "PATCH"], answer: 0 },
  { q: "What does Big O notation describe?", opts: ["Upper bound on algorithm growth rate as input size increases", "The exact runtime in milliseconds", "Memory allocation in bytes", "The number of function calls"], answer: 0 },
  { q: "What is the purpose of a message queue in distributed systems?", opts: ["Decouples producers from consumers to handle varying throughput and ensure delivery", "Stores user session data", "Manages database migrations", "Compresses API payloads"], answer: 0 },
];

function getQuestions(skillName: string): QuizQuestion[] {
  const key = Object.keys(QUIZ_BANK).find((k) => k.toLowerCase() === skillName.toLowerCase());
  return key ? QUIZ_BANK[key] : GENERIC_QUESTIONS;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Toggle({ label, defaultOn = false }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <span className="text-sm">{label}</span>
      <button
        onClick={() => setOn((v) => !v)}
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-gradient-primary" : "bg-white/15"}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "left-4.5 translate-x-0.5" : "left-0.5"}`} />
      </button>
    </div>
  );
}

// ── Skill quiz dialog ─────────────────────────────────────────────────────────

function SkillQuizDialog({
  open,
  skillName,
  onClose,
  onPassed,
}: {
  open: boolean;
  skillName: string;
  onClose: () => void;
  onPassed: (score: number) => void;
}) {
  const questions = getQuestions(skillName);
  const total = questions.length;

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);

  const reset = () => {
    setStep(0);
    setSelected(null);
    setCorrect(null);
    setCorrectCount(0);
    setDone(false);
  };

  const handleAnswer = (i: number) => {
    if (selected !== null) return;
    const isCorrect = i === questions[step].answer;
    setSelected(i);
    setCorrect(isCorrect);
    const newCount = correctCount + (isCorrect ? 1 : 0);

    setTimeout(() => {
      if (step < total - 1) {
        setStep((s) => s + 1);
        setSelected(null);
        setCorrect(null);
        setCorrectCount(newCount);
      } else {
        setCorrectCount(newCount);
        setDone(true);
      }
    }, 900);
  };

  const finalScore = done ? Math.round((correctCount / total) * 100) : 0;
  const passed = finalScore >= 60;

  const handleClose = () => {
    if (done && passed) onPassed(finalScore);
    onClose();
    setTimeout(reset, 300);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-lg bg-card border border-white/10 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            {skillName} — Skill Verification
          </DialogTitle>
        </DialogHeader>

        {!done ? (
          <div className="space-y-4">
            {/* Progress */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Question {step + 1} of {total}</span>
              <span>{Math.round(((step) / total) * 100)}% complete</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/8">
              <motion.div
                className="h-full rounded-full bg-gradient-primary"
                animate={{ width: `${((step + 1) / total) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            {/* Question */}
            <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm font-medium">
              {questions[step].q}
            </div>

            {/* Options */}
            <div className="space-y-2">
              {questions[step].opts.map((opt, i) => {
                const isSelected = selected === i;
                const isCorrectOpt = i === questions[step].answer;
                const showFeedback = selected !== null;

                return (
                  <button
                    key={i}
                    disabled={selected !== null}
                    onClick={() => handleAnswer(i)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition flex items-center justify-between gap-2 ${
                      showFeedback && isCorrectOpt
                        ? "border-neon-green/40 bg-neon-green/10 text-neon-green"
                        : showFeedback && isSelected && !isCorrectOpt
                        ? "border-destructive/40 bg-destructive/10 text-destructive"
                        : "border-white/10 bg-white/5 hover:border-primary/30 hover:bg-primary/10"
                    }`}
                  >
                    <span>
                      <strong className="text-[10px] mr-2">{String.fromCharCode(65 + i)}.</strong>
                      {opt}
                    </span>
                    {showFeedback && isCorrectOpt && <Check className="h-3.5 w-3.5 text-neon-green shrink-0" />}
                    {showFeedback && isSelected && !isCorrectOpt && <X className="h-3.5 w-3.5 text-destructive shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4 space-y-4"
          >
            <div className="text-5xl">{passed ? "🏆" : "📚"}</div>
            <div className={`text-xl font-bold font-display ${passed ? "text-gradient" : "text-muted-foreground"}`}>
              {passed ? `${skillName} Verified!` : "Keep Practising"}
            </div>

            <div className="flex justify-center">
              <ProgressRing
                value={finalScore}
                size={100}
                strokeWidth={7}
                color={passed ? "green" : "pink"}
                label="Score"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <div className="text-lg font-bold text-gradient">{correctCount}/{total}</div>
                <div className="text-muted-foreground">Correct</div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
                <div className={`text-lg font-bold ${passed ? "text-neon-green" : "text-destructive"}`}>
                  {passed ? "PASS" : "FAIL"}
                </div>
                <div className="text-muted-foreground">Result</div>
              </div>
            </div>

            {passed ? (
              <div className="rounded-xl bg-primary/10 border border-primary/25 p-3 text-xs">
                <div className="font-semibold text-primary">
                  ✓ "{skillName}" badge added to your profile
                </div>
                <div className="text-muted-foreground mt-0.5">
                  Verified skills unlock more project matches
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Score ≥60% to earn the verified badge. Review the topic and try again!
              </p>
            )}

            <div className="flex gap-2">
              {!passed && (
                <button
                  onClick={() => { reset(); }}
                  className="flex-1 rounded-xl border border-white/12 bg-white/5 py-2.5 text-sm font-medium hover:bg-white/10 transition"
                >
                  Try Again
                </button>
              )}
              <button
                onClick={handleClose}
                className="flex-1 rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition"
              >
                {passed ? "View Profile" : "Close"}
              </button>
            </div>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Skills tab content ────────────────────────────────────────────────────────

function SkillsTab() {
  const [localSkills, setLocalSkills] = useState<Skill[]>(mockSkills as Skill[]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState("Intermediate");
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizSkill, setQuizSkill] = useState("");

  const verified = localSkills.filter((s) => s.verified);
  const unverified = localSkills.filter((s) => !s.verified);

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    const exists = localSkills.some((s) => s.name.toLowerCase() === newSkillName.trim().toLowerCase());
    if (exists) return;
    setQuizSkill(newSkillName.trim());
    setShowAddForm(false);
    setQuizOpen(true);
  };

  const handleVerifyExisting = (name: string) => {
    setQuizSkill(name);
    setQuizOpen(true);
  };

  const handleQuizPassed = (score: number) => {
    const today = new Date().toISOString().split("T")[0];
    setLocalSkills((prev) => {
      const existing = prev.find((s) => s.name.toLowerCase() === quizSkill.toLowerCase());
      if (existing) {
        return prev.map((s) =>
          s.name.toLowerCase() === quizSkill.toLowerCase()
            ? { ...s, verified: true, verifiedDate: today, score }
            : s
        );
      }
      return [
        ...prev,
        { name: quizSkill, level: newSkillLevel, verified: true, verifiedDate: today, score },
      ];
    });
    setNewSkillName("");
  };

  const handleQuizClose = () => {
    setQuizOpen(false);
    // If skill wasn't already in list and quiz wasn't passed, add as unverified
    setLocalSkills((prev) => {
      const exists = prev.some((s) => s.name.toLowerCase() === quizSkill.toLowerCase());
      if (!exists) {
        return [...prev, { name: quizSkill, level: newSkillLevel, verified: false, score: null }];
      }
      return prev;
    });
    setNewSkillName("");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Your Skills</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Add a skill to instantly take an AI-generated verification test and earn a badge.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-3 py-2 text-xs font-semibold text-white shadow-glow hover:opacity-90 transition"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill
        </button>
      </div>

      {/* Add skill form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border border-primary/30 bg-primary/6 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-semibold text-primary flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5" />
                Add & verify a new skill
              </div>
              <button onClick={() => setShowAddForm(false)}>
                <X className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <input
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                placeholder="e.g. TypeScript, React, Python…"
                className="rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground"
              />
              <select
                value={newSkillLevel}
                onChange={(e) => setNewSkillLevel(e.target.value)}
                className="rounded-xl border border-white/12 bg-[hsl(var(--card))] px-3 py-2 text-sm outline-none focus:border-primary/40"
              >
                {["Beginner", "Intermediate", "Advanced", "Expert"].map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddSkill}
                disabled={!newSkillName.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-primary px-4 py-2 text-xs font-semibold text-white shadow-glow hover:opacity-90 transition disabled:opacity-40"
              >
                <Play className="h-3 w-3" />
                Start Test
              </button>
            </div>
            <p className="mt-2 text-[10px] text-muted-foreground">
              A 10-question AI-generated test will start immediately. Pass ≥60% to earn a verified badge.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verified skills */}
      {verified.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-card/40 p-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-4 w-4 text-neon-green" />
            <span className="text-sm font-semibold">Verified ({verified.length})</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {verified.map((s, i) => (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-xl border border-neon-green/20 bg-neon-green/6 p-3"
              >
                <div className="flex items-center gap-3">
                  <ProgressRing value={s.score ?? 0} size={38} strokeWidth={3} color="green" label="" showLabel={false} />
                  <div>
                    <div className="text-sm font-semibold">{s.name}</div>
                    <div className="text-[10px] text-muted-foreground">
                      {s.level} · Score: {s.score ?? "—"}
                    </div>
                  </div>
                </div>
                <AIBadge label="Verified" state="verified" size="sm" />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Unverified skills */}
      {unverified.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-card/40 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-amber-400" />
            <span className="text-sm font-semibold">Unverified — take a test to earn your badge</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {unverified.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/4 p-3"
              >
                <div>
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-[10px] text-muted-foreground">{s.level}</div>
                </div>
                <button
                  onClick={() => handleVerifyExisting(s.name)}
                  className="flex items-center gap-1.5 rounded-lg bg-primary/15 border border-primary/30 px-3 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/25 transition"
                >
                  <Play className="h-3 w-3" /> Verify
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quiz dialog */}
      <SkillQuizDialog
        open={quizOpen}
        skillName={quizSkill}
        onClose={handleQuizClose}
        onPassed={handleQuizPassed}
      />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "skills", label: "Skills", icon: Code },
  { id: "security", label: "Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "billing", label: "Billing", icon: CreditCard },
];

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({ meta: [{ title: "Settings — TalentStage" }] }),
  component: Settings,
});

function Settings() {
  const [tab, setTab] = useState("profile");

  return (
    <DashboardShell variant="freelancer" title="Settings" subtitle="Manage your account, skills, security, and preferences.">
      <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
        {/* Tab list */}
        <div className="space-y-1 h-fit">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-left transition ${
                tab === id
                  ? "bg-primary/12 border border-primary/25 text-primary"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-white/10 bg-card/60 p-6 backdrop-blur-xl"
        >
          {tab === "profile" && (
            <div className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-primary flex items-center justify-center text-lg font-bold text-white">
                    AK
                  </div>
                  <button className="absolute -bottom-1 -right-1 rounded-full bg-card border border-white/15 p-1.5">
                    <Camera className="h-3 w-3 text-muted-foreground" />
                  </button>
                </div>
                <div>
                  <div className="text-sm font-semibold">Alex Kim</div>
                  <div className="text-xs text-muted-foreground">Full-Stack Engineer · San Francisco, CA</div>
                  <button className="mt-1 text-xs text-primary hover:underline">Upload new photo</button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Full name", value: "Alex Kim" },
                  { label: "Username", value: "alexkim_dev" },
                  { label: "Email", value: "alex@example.com" },
                  { label: "Phone", value: "+1 (555) 000-0000" },
                  { label: "Location", value: "San Francisco, CA" },
                  { label: "Hourly Rate", value: "$120/hr" },
                  { label: "Website", value: "alexkim.dev" },
                  { label: "LinkedIn", value: "linkedin.com/in/alexkim" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <label className="block text-xs font-medium mb-1.5 text-muted-foreground">{label}</label>
                    <input
                      defaultValue={value}
                      className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5 text-muted-foreground">Bio</label>
                <textarea
                  rows={3}
                  defaultValue="Full-stack engineer specializing in SaaS products with React, TypeScript, and Node.js. 8+ years shipping production apps."
                  className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 resize-none"
                />
              </div>

              {/* Availability toggle */}
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
                <div>
                  <div className="text-sm font-medium">Available for hire</div>
                  <div className="text-xs text-muted-foreground">Clients can see you in search results</div>
                </div>
                <Toggle label="" defaultOn />
              </div>

              <button className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition">
                <Save className="h-4 w-4" />
                Save changes
              </button>
            </div>
          )}

          {tab === "skills" && <SkillsTab />}

          {tab === "security" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold mb-3">Change Password</h3>
                {["Current password", "New password", "Confirm new password"].map((l) => (
                  <div key={l} className="mb-3">
                    <label className="block text-xs font-medium mb-1.5 text-muted-foreground">{l}</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-sm outline-none focus:border-primary/40"
                    />
                  </div>
                ))}
                <button className="rounded-xl bg-gradient-primary px-5 py-2 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition">
                  Update Password
                </button>
              </div>
              <div className="border-t border-white/8 pt-5">
                <h3 className="text-sm font-semibold mb-1">Two-Factor Authentication</h3>
                <p className="text-xs text-muted-foreground mb-3">Add an extra layer of security to your account.</p>
                <button className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/20 transition">
                  Enable 2FA
                </button>
              </div>
            </div>
          )}

          {tab === "notifications" && (
            <div>
              <h3 className="text-sm font-semibold mb-4">Email Notifications</h3>
              <div className="space-y-0">
                <Toggle label="New project matches" defaultOn />
                <Toggle label="Proposal updates" defaultOn />
                <Toggle label="Message received" defaultOn />
                <Toggle label="Milestone approved" defaultOn />
                <Toggle label="Payment received" defaultOn />
                <Toggle label="AI score updates" />
                <Toggle label="Community mentions" />
                <Toggle label="Marketing emails" />
              </div>
            </div>
          )}

          {tab === "billing" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-primary/25 bg-primary/10 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm">Pro Plan</div>
                    <div className="text-xs text-muted-foreground">$29/month · Renews July 1, 2025</div>
                  </div>
                  <button className="rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium hover:bg-white/10 transition">
                    Manage
                  </button>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">Payment Method</h3>
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="text-sm font-medium">Visa ending in 4242</div>
                      <div className="text-xs text-muted-foreground">Expires 12/27</div>
                    </div>
                  </div>
                  <button className="text-xs text-primary hover:underline">Change</button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </DashboardShell>
  );
}
