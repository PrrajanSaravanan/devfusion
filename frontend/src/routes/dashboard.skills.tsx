import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { ShieldCheck, Clock, Plus, Play, Award, Check, X, Loader2, Trash2, RefreshCw, XCircle } from "lucide-react";
import { useMySkills, useAddSkill, useDeleteSkill, useVerifySkill } from "@/hooks/useApi";
import { AIBadge } from "@/components/ui/AIBadge";
import { ProgressRing } from "@/components/ui/ProgressRing";

export const Route = createFileRoute("/dashboard/skills")({
  head: () => ({ meta: [{ title: "Skill Verification — TalentStage" }] }),
  component: SkillVerification,
});

type Question = { q: string; opts: string[]; answer: number };

const QUESTION_BANK: Record<string, Question[]> = {
  typescript: [
    { q: "Which utility type makes all properties of T optional?", opts: ["Partial<T>", "Required<T>", "Readonly<T>", "Pick<T, K>"], answer: 0 },
    { q: "What does the 'infer' keyword do in conditional types?", opts: ["Extracts a type from a conditional branch", "Narrows a union type", "Creates a generic constraint", "Merges two interfaces"], answer: 0 },
    { q: "What does 'keyof T' produce?", opts: ["A union of T's property keys as string literals", "An array of T's values", "A mapped version of T", "The prototype of T"], answer: 0 },
    { q: "Which type is the bottom type in TypeScript (has no values)?", opts: ["never", "void", "unknown", "undefined"], answer: 0 },
    { q: "What does 'as const' do to a literal?", opts: ["Narrows it to its exact literal type and makes it readonly", "Casts it to a constant primitive", "Removes mutability from the entire module", "Forces a runtime check"], answer: 0 },
    { q: "Which utility type removes null and undefined from T?", opts: ["NonNullable<T>", "Exclude<T, null>", "Omit<T, null>", "Strip<T>"], answer: 0 },
    { q: "What does ReturnType<T> extract?", opts: ["The return type of a function type T", "The argument types of T", "The instance type of a class T", "The keys of T"], answer: 0 },
    { q: "Which of these creates an object type whose keys are K and values are V?", opts: ["Record<K, V>", "Map<K, V>", "Dict<K, V>", "Index<K, V>"], answer: 0 },
    { q: "How do you make a type that is either A or B?", opts: ["A | B", "A & B", "A ^ B", "Union<A, B>"], answer: 0 },
    { q: "What is 'unknown' different from 'any'?", opts: ["unknown requires narrowing before use; any skips type checks", "unknown is deprecated; any is preferred", "They are identical", "unknown only works with primitives"], answer: 0 },
    { q: "Which decorator target would you use to annotate a class method?", opts: ["MethodDecorator", "PropertyDecorator", "ClassDecorator", "ParameterDecorator"], answer: 0 },
    { q: "What does 'satisfies' operator do (TS 4.9+)?", opts: ["Validates a value against a type without widening the inferred type", "Replaces 'as' casting", "Marks a function as type-safe", "Asserts at runtime"], answer: 0 },
  ],
  javascript: [
    { q: "What does Promise.all() do when one promise rejects?", opts: ["Rejects immediately with that error", "Waits for all others to finish", "Ignores the rejection", "Resolves with partial results"], answer: 0 },
    { q: "What is the type of 'typeof null' in JavaScript?", opts: ["'object'", "'null'", "'undefined'", "'boolean'"], answer: 0 },
    { q: "Which method removes and returns the last element of an array?", opts: ["pop()", "shift()", "splice()", "slice()"], answer: 0 },
    { q: "What is a closure?", opts: ["A function that retains access to its outer scope's variables", "A frozen object", "A class with private fields", "An IIFE"], answer: 0 },
    { q: "Which queue has higher priority — microtask or macrotask?", opts: ["Microtask queue", "Macrotask queue", "They are equal", "It depends on the browser"], answer: 0 },
    { q: "What does Array.prototype.reduce() return?", opts: ["A single accumulated value", "A new array", "A boolean", "A shallow copy"], answer: 0 },
    { q: "How do you create a truly unique key in JavaScript?", opts: ["Symbol()", "UUID()", "Math.random()", "new Object()"], answer: 0 },
    { q: "What does the spread operator (...) do with an array?", opts: ["Expands its elements in place", "Creates a deep clone", "Freezes the array", "Sorts it"], answer: 0 },
    { q: "Which of these is NOT a falsy value in JavaScript?", opts: ["[]", "0", "\"\"", "null"], answer: 0 },
    { q: "What does 'use strict' enable?", opts: ["Stricter parsing and error reporting at runtime", "TypeScript type checking", "Immutable variables", "ES module mode"], answer: 0 },
    { q: "What does structuredClone() do?", opts: ["Creates a deep clone of an object", "Shallow copies an object", "Freezes an object recursively", "Serializes to JSON"], answer: 0 },
    { q: "Which method creates a new array with elements that pass a test?", opts: ["filter()", "find()", "some()", "every()"], answer: 0 },
  ],
  react: [
    { q: "What triggers a React component to re-render?", opts: ["State or prop change", "Only state change", "Only prop change", "A ref update"], answer: 0 },
    { q: "Why must keys in lists be stable and unique?", opts: ["So React can correctly identify which items changed during reconciliation", "To improve CSS specificity", "To satisfy TypeScript generics", "For SSR hydration only"], answer: 0 },
    { q: "What does React.memo() do?", opts: ["Skips re-rendering if props haven't changed", "Memoizes expensive computations", "Caches the component's DOM node", "Prevents state updates"], answer: 0 },
    { q: "What does useCallback() memoize?", opts: ["A function reference", "A computed value", "A DOM node", "A context value"], answer: 0 },
    { q: "When does the cleanup function in useEffect run?", opts: ["Before the next effect and when the component unmounts", "Only on unmount", "Before every render", "After every render"], answer: 0 },
    { q: "What is the purpose of React Context?", opts: ["Pass data through the component tree without prop drilling", "Manage global async state", "Replace Redux entirely", "Store DOM references"], answer: 0 },
    { q: "What does useRef() return?", opts: ["A mutable object whose .current change doesn't trigger a re-render", "A state variable", "A memoized value", "A forwarded ref"], answer: 0 },
    { q: "What does startTransition() do?", opts: ["Marks updates as non-urgent so React can interrupt them", "Starts a CSS transition", "Defers component mounting", "Batches state updates synchronously"], answer: 0 },
    { q: "Which hook should you use to run code after every render?", opts: ["useEffect with no dependency array... wait — useEffect(() => {...})", "useLayoutEffect", "useInsertionEffect", "useMemo"], answer: 0 },
    { q: "What problem do error boundaries solve?", opts: ["Catch JavaScript errors in child components and display a fallback UI", "Catch network errors", "Validate prop types at runtime", "Prevent infinite render loops"], answer: 0 },
    { q: "What does 'key' prop do when changed on a component?", opts: ["Forces React to remount the component", "Updates the component's state", "Triggers a CSS animation", "Marks the element as unique"], answer: 0 },
    { q: "What is the difference between useMemo and useCallback?", opts: ["useMemo memoizes a value; useCallback memoizes a function", "useCallback memoizes a value; useMemo memoizes a function", "They are identical", "useMemo is for async; useCallback is for sync"], answer: 0 },
  ],
  python: [
    { q: "What does the GIL (Global Interpreter Lock) prevent in CPython?", opts: ["Multiple threads executing Python bytecode simultaneously", "Multiple processes sharing memory", "Garbage collection during execution", "Module imports in parallel"], answer: 0 },
    { q: "What is a Python generator?", opts: ["A function that yields values lazily using 'yield'", "A class that creates objects", "A comprehension that returns a set", "A decorator that caches results"], answer: 0 },
    { q: "What is the difference between 'is' and '==' in Python?", opts: ["'is' checks identity (same object); '==' checks equality (same value)", "They are the same", "'is' is for strings only", "'==' checks identity"], answer: 0 },
    { q: "What does a context manager (with statement) guarantee?", opts: ["__exit__ is called even if an exception occurs", "The block runs asynchronously", "Variables are scoped to the block", "Memory is pre-allocated"], answer: 0 },
    { q: "What does *args capture in a function definition?", opts: ["Extra positional arguments as a tuple", "Extra keyword arguments as a dict", "All arguments as a list", "Default argument values"], answer: 0 },
    { q: "What is a list comprehension?", opts: ["A concise way to create a list: [expr for x in iterable if condition]", "A method to compress a list", "A way to declare typed lists", "An iterator protocol"], answer: 0 },
    { q: "What does @staticmethod do?", opts: ["Defines a method that doesn't receive the class or instance as its first argument", "Makes a method callable without creating an instance", "Caches the method result", "Marks the method as private"], answer: 0 },
    { q: "What does __repr__ return?", opts: ["An unambiguous string representation, ideally reproducible as code", "A human-friendly string", "The hash of the object", "The class name only"], answer: 0 },
    { q: "Which built-in creates a list of (index, value) pairs from an iterable?", opts: ["enumerate()", "zip()", "map()", "iter()"], answer: 0 },
    { q: "What does 'None' compare to in Python?", opts: ["It should be compared with 'is None', not '== None'", "It equals False", "It equals 0", "It equals ''"], answer: 0 },
    { q: "What is a decorator?", opts: ["A function that takes a function and returns a modified version of it", "A class attribute annotation", "A syntax for type hints", "A context manager shorthand"], answer: 0 },
    { q: "What does dict.get(key, default) do?", opts: ["Returns the value for key or default if key is absent (no KeyError)", "Inserts default if key is absent", "Raises KeyError if absent", "Returns a copy of the dict"], answer: 0 },
  ],
  node: [
    { q: "What makes Node.js non-blocking?", opts: ["The event loop with asynchronous I/O callbacks", "Multiple threads per request", "Shared memory between processes", "Built-in worker pool for all tasks"], answer: 0 },
    { q: "What does process.nextTick() do?", opts: ["Queues a callback before the next event loop iteration (microtask-like)", "Schedules a callback in the next macrotask", "Defers execution by one tick = 1ms", "Exits the process after the callback"], answer: 0 },
    { q: "Which Node.js module lets you fork processes to use multiple CPU cores?", opts: ["cluster", "child_process", "worker_threads", "os"], answer: 0 },
    { q: "What are Streams in Node.js used for?", opts: ["Processing data chunk by chunk without loading it all into memory", "Streaming audio/video only", "Async file locking", "HTTP long-polling"], answer: 0 },
    { q: "What does require() cache after the first call?", opts: ["The module's exports object, returning the same reference on future calls", "The module's source code", "Nothing — it re-evaluates every call", "Only built-in modules"], answer: 0 },
    { q: "How do you pass an error to Express's error-handling middleware?", opts: ["Call next(err)", "throw err inside the route", "Return res.status(500)", "Emit an 'error' event"], answer: 0 },
    { q: "What does EventEmitter.on() do?", opts: ["Registers a listener for a named event", "Emits an event once", "Removes all listeners", "Limits listeners to one call"], answer: 0 },
    { q: "Which method reads a file without blocking the event loop?", opts: ["fs.readFile()", "fs.readFileSync()", "fs.open()", "require('fs').read()"], answer: 0 },
    { q: "What is the purpose of package-lock.json?", opts: ["Lock exact dependency versions for reproducible installs", "List scripts available in the project", "Document the public API", "Cache downloaded packages"], answer: 0 },
    { q: "What does Buffer represent in Node.js?", opts: ["A fixed-size chunk of raw binary memory", "A string buffer for concatenation", "An async queue", "A TCP socket buffer"], answer: 0 },
    { q: "What is middleware in Express?", opts: ["A function with (req, res, next) that intercepts the request pipeline", "A database abstraction layer", "A route handler", "A template engine"], answer: 0 },
    { q: "How do Worker Threads differ from the cluster module?", opts: ["Workers share memory via SharedArrayBuffer; cluster forks full processes", "They are identical", "Cluster shares memory; workers don't", "Workers replace the event loop"], answer: 0 },
  ],
  default: [
    { q: "What does REST stand for?", opts: ["Representational State Transfer", "Remote Execution State Transfer", "Resource Exchange Standard Technology", "Reliable Event-Driven Service Transport"], answer: 0 },
    { q: "Which HTTP status code means 'resource not found'?", opts: ["404", "400", "403", "500"], answer: 0 },
    { q: "What is the difference between SQL INNER JOIN and LEFT JOIN?", opts: ["INNER returns matching rows only; LEFT returns all left rows plus matches", "LEFT returns matching rows only", "They are the same", "INNER includes NULLs"], answer: 0 },
    { q: "What does Big O notation O(n log n) represent?", opts: ["Linearithmic growth — typical of efficient sorting algorithms", "Quadratic growth", "Linear growth", "Logarithmic growth"], answer: 0 },
    { q: "What does the 'S' in SOLID stand for?", opts: ["Single Responsibility Principle", "Separation of Concerns", "Service Abstraction", "Stateless Design"], answer: 0 },
    { q: "What is the difference between git merge and git rebase?", opts: ["Rebase replays commits on top of another branch (linear history); merge creates a merge commit", "They produce identical history", "Merge replays commits; rebase creates a merge commit", "Rebase is only for feature branches"], answer: 0 },
    { q: "What is the main difference between a Docker container and a VM?", opts: ["Containers share the host OS kernel; VMs include a full OS", "VMs are faster than containers", "Containers include a full OS", "They are equivalent in resource usage"], answer: 0 },
    { q: "What is the difference between authentication and authorization?", opts: ["Authentication verifies who you are; authorization determines what you can do", "They are the same", "Authorization verifies who you are", "Authentication manages permissions"], answer: 0 },
    { q: "Which HTTP method is idempotent and used to update a full resource?", opts: ["PUT", "POST", "PATCH", "GET"], answer: 0 },
    { q: "What is CI/CD?", opts: ["Continuous Integration / Continuous Delivery — automating build, test, and deploy", "Code Inspection / Code Deployment", "Central Integration / Centralized Deployment", "Containerized Infrastructure / Cloud Deployment"], answer: 0 },
    { q: "What is a race condition?", opts: ["A bug where the output depends on the non-deterministic order of concurrent operations", "A CPU performance bottleneck", "An infinite loop caused by recursion", "A memory leak from unreferenced objects"], answer: 0 },
    { q: "What is database indexing used for?", opts: ["Speed up query lookups at the cost of extra storage and write overhead", "Enforce uniqueness constraints only", "Compress table data", "Replicate data across nodes"], answer: 0 },
  ],
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getQuestions(skillName: string): Question[] {
  const key = skillName.toLowerCase();
  if (key.includes("typescript") || key.includes(" ts")) return shuffle(QUESTION_BANK.typescript).slice(0, 10);
  if (key.includes("javascript") || key.includes(" js")) return shuffle(QUESTION_BANK.javascript).slice(0, 10);
  if (key.includes("react")) return shuffle(QUESTION_BANK.react).slice(0, 10);
  if (key.includes("python")) return shuffle(QUESTION_BANK.python).slice(0, 10);
  if (key.includes("node")) return shuffle(QUESTION_BANK.node).slice(0, 10);
  return shuffle(QUESTION_BANK.default).slice(0, 10);
}

const PASS_THRESHOLD = 7; // out of 10

function SkillVerification() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizSkill, setQuizSkill] = useState<{ id: string; name: string } | null>(null);
  const [quizStep, setQuizStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [quizDone, setQuizDone] = useState(false);
  const [passed, setPassed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [newSkillName, setNewSkillName] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const { data: apiSkills, isLoading } = useMySkills();
  const addSkillMutation = useAddSkill();
  const deleteSkillMutation = useDeleteSkill();
  const verifySkillMutation = useVerifySkill();

  const skills = apiSkills ?? [];
  const verified = skills.filter((s) => s.verified);
  const unverified = skills.filter((s) => !s.verified);

  const startQuiz = (id: string, name: string) => {
    const qs = getQuestions(name);
    setQuestions(qs);
    setQuizSkill({ id, name });
    setQuizStep(0);
    setSelected(null);
    setCorrect(null);
    setQuizDone(false);
    setPassed(false);
    setCorrectCount(0);
  };

  const answer = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    const isCorrect = i === questions[quizStep].answer;
    setCorrect(isCorrect);
    const newCount = correctCount + (isCorrect ? 1 : 0);

    setTimeout(() => {
      if (quizStep < questions.length - 1) {
        setQuizStep(quizStep + 1);
        setSelected(null);
        setCorrect(null);
        setCorrectCount(newCount);
      } else {
        const didPass = newCount >= PASS_THRESHOLD;
        const score = Math.round((newCount / questions.length) * 100);
        setPassed(didPass);
        setCorrectCount(newCount);
        if (didPass && quizSkill) {
          verifySkillMutation.mutate({ skillId: quizSkill.id, score });
        }
        setQuizDone(true);
      }
    }, 900);
  };

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    addSkillMutation.mutate({ name: newSkillName.trim(), level: "Intermediate" }, {
      onSuccess: () => { setNewSkillName(""); setShowAdd(false); },
    });
  };

  return (
    <DashboardShell variant="freelancer" title="Skill Verification" subtitle="Earn AI-verified badges that unlock premium projects.">
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Left — skills grid */}
        <div className="space-y-5">
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {/* Verified */}
          {verified.length > 0 && (
            <div className="rounded-2xl border border-border bg-white p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheck className="h-4 w-4 text-neon-green" />
                <span className="text-sm font-semibold">Verified Skills ({verified.length})</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {verified.map((s, i) => (
                  <motion.div
                    key={s._id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center justify-between rounded-xl border border-neon-green/20 bg-neon-green/6 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <ProgressRing value={s.score ?? 0} size={40} strokeWidth={3.5} color="green" label="" showLabel={false} />
                      <div>
                        <div className="text-sm font-semibold">{s.name}</div>
                        <div className="text-[10px] text-muted-foreground">{s.level} · Score: {s.score}</div>
                      </div>
                    </div>
                    <AIBadge label="Verified" state="verified" size="sm" />
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Unverified */}
          <div className="rounded-2xl border border-border bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-400" />
                <span className="text-sm font-semibold">
                  {unverified.length > 0 ? "Unverified Skills — take a test to unlock" : "No skills yet"}
                </span>
              </div>
              <button
                onClick={() => setShowAdd((v) => !v)}
                className="flex items-center gap-1.5 rounded-lg bg-primary/15 border border-primary/30 px-3 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/25 transition"
              >
                <Plus className="h-3 w-3" /> Add Skill
              </button>
            </div>

            {showAdd && (
              <div className="flex gap-2 mb-4">
                <input
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                  placeholder="Skill name (e.g. TypeScript)"
                  className="flex-1 rounded-xl border border-border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary/40 placeholder:text-muted-foreground"
                />
                <button
                  onClick={handleAddSkill}
                  disabled={addSkillMutation.isPending}
                  className="rounded-xl bg-gradient-primary px-4 py-2 text-xs font-semibold text-white shadow-glow hover:opacity-90 transition disabled:opacity-50"
                >
                  {addSkillMutation.isPending ? "…" : "Add"}
                </button>
              </div>
            )}

            {!isLoading && unverified.length === 0 && !showAdd && (
              <p className="text-xs text-muted-foreground text-center py-4">Add skills above to start verifying them.</p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {unverified.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between rounded-xl border border-border bg-gray-50 p-3"
                >
                  <div>
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className="text-[10px] text-muted-foreground">{s.level}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startQuiz(s._id, s.name)}
                      className="flex items-center gap-1.5 rounded-lg bg-primary/15 border border-primary/30 px-3 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/25 transition"
                    >
                      <Play className="h-3 w-3" /> Verify
                    </button>
                    <button
                      onClick={() => deleteSkillMutation.mutate(s._id)}
                      className="rounded-lg border border-border bg-gray-50 p-1.5 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — quiz panel */}
        <div className="rounded-2xl border border-border bg-white p-5 h-fit">
          {!quizSkill ? (
            <div className="text-center py-8">
              <Award className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-30" />
              <div className="text-sm font-semibold">Select a skill to verify</div>
              <p className="text-xs text-muted-foreground mt-1">
                Answer 10 questions. Get 7 or more correct to earn your verified badge.
              </p>
            </div>
          ) : quizDone ? (
            passed ? (
              /* Pass screen */
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="text-center py-4 space-y-4"
              >
                <div className="text-5xl">🏆</div>
                <div className="text-lg font-bold font-display text-gradient">{quizSkill.name} Verified!</div>
                <div className="text-sm text-muted-foreground">
                  {correctCount}/10 correct · {Math.round((correctCount / 10) * 100)}% score
                </div>
                <AIBadge label={`${quizSkill.name} Expert`} state="verified" size="lg" className="mx-auto" />
                <div className="rounded-xl bg-primary/10 border border-primary/25 p-3 text-xs">
                  <div className="font-semibold text-primary">Badge unlocked · Added to your profile</div>
                </div>
                <button
                  onClick={() => setQuizSkill(null)}
                  className="w-full rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-white"
                >
                  Verify another skill
                </button>
              </motion.div>
            ) : (
              /* Fail screen */
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="text-center py-4 space-y-4"
              >
                <XCircle className="h-14 w-14 text-destructive mx-auto" />
                <div className="text-lg font-bold font-display">Not Verified</div>
                <div className="text-sm text-muted-foreground">
                  {correctCount}/10 correct — need at least {PASS_THRESHOLD}/10 to pass
                </div>
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive font-medium">
                  Score: {Math.round((correctCount / 10) * 100)}% · Passing score: 70%
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => startQuiz(quizSkill.id, quizSkill.name)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-white"
                  >
                    <RefreshCw className="h-4 w-4" /> Try Again
                  </button>
                  <button
                    onClick={() => setQuizSkill(null)}
                    className="w-full rounded-xl border border-border py-2.5 text-sm text-muted-foreground hover:bg-gray-50 transition"
                  >
                    Choose another skill
                  </button>
                </div>
              </motion.div>
            )
          ) : questions.length > 0 ? (
            /* Active quiz */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">{quizSkill.name} Test</div>
                <button onClick={() => setQuizSkill(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-gray-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-primary"
                  animate={{ width: `${((quizStep + 1) / questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                <span>Question {quizStep + 1}/{questions.length}</span>
                <span>{correctCount} correct so far</span>
              </div>

              <div className="rounded-xl border border-border bg-gray-50 p-4 text-sm font-medium leading-snug">
                {questions[quizStep].q}
              </div>

              <div className="space-y-2">
                {questions[quizStep].opts.map((opt, i) => {
                  const isSelected = selected === i;
                  const isCorrect = i === questions[quizStep].answer;
                  const showFeedback = selected !== null;

                  return (
                    <button
                      key={i}
                      disabled={selected !== null}
                      onClick={() => answer(i)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                        showFeedback && isCorrect
                          ? "border-neon-green/40 bg-neon-green/10 text-neon-green"
                          : showFeedback && isSelected && !isCorrect
                          ? "border-destructive/40 bg-destructive/10 text-destructive"
                          : "border-border bg-gray-50 hover:border-primary/30 hover:bg-primary/10"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[10px] shrink-0">{String.fromCharCode(65 + i)}.</span>
                        <span className="flex-1">{opt}</span>
                        {showFeedback && isCorrect && <Check className="ml-auto h-3.5 w-3.5 text-neon-green shrink-0" />}
                        {showFeedback && isSelected && !isCorrect && <X className="ml-auto h-3.5 w-3.5 text-destructive shrink-0" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Mini score tracker */}
              <div className="flex gap-1 justify-center pt-1">
                {questions.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i < quizStep ? "bg-primary/40" : i === quizStep ? "bg-primary" : "bg-gray-100"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </DashboardShell>
  );
}
