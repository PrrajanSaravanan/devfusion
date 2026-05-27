// ── AI feature logic (deterministic / keyword-based — no external LLM) ─────────

// ── Types ───────────────────────────────────────────────────────────────────────

export interface ScopingResult {
  deliverables: string[];
  timeline: string;
  budgetRange: string;
  skills: string[];
  teamSize: string;
  complexity: "Low" | "Medium" | "High";
}

export interface PortfolioSuggestion {
  tip: string;
  impact: string;
  severity: "high" | "medium" | "low";
}

export interface QuizQuestion {
  q: string;
  opts: string[];
  answer: number;
}

export interface ProposalScores {
  overall: number;
  relevance: number;
  clarity: number;
  value: number;
}

// ── Freelancer matching ──────────────────────────────────────────────────────────

export function computeMatches<T extends {
  _id: unknown;
  topSkills: string[];
  match: number;
  rating: number;
  completedProjects: number;
  name: string;
  hourlyRate: number;
  isPro?: boolean;
}>(freelancers: T[], skillsString: string): (T & {
  matchScore: number;
  matchedSkills: string[];
  reasons: string[];
})[] {
  const wanted = skillsString
    .toLowerCase()
    .split(/[,\s]+/)
    .filter(Boolean);

  return freelancers
    .map((f) => {
      const fSkills = (f.topSkills || []).map((s) => s.toLowerCase());
      const matchedSkills = wanted.filter((w) =>
        fSkills.some((fs) => fs.includes(w) || w.includes(fs))
      );
      const skillsScore =
        wanted.length > 0 ? (matchedSkills.length / wanted.length) * 100 : 50;
      const qualityScore = f.match || 80;
      const ratingScore = Math.max(0, (f.rating - 4.0) * 100);
      const proBoost = f.isPro ? 8 : 0;
      const matchScore = Math.round(
        skillsScore * 0.45 + qualityScore * 0.3 + ratingScore * 0.25 + proBoost
      );

      const reasons: string[] = [];
      if (matchedSkills.length > 0)
        reasons.push(`Matches ${matchedSkills.length} required skill${matchedSkills.length > 1 ? "s" : ""}`);
      if (f.rating >= 4.8) reasons.push(`Top-rated: ${f.rating}★`);
      if (f.completedProjects >= 50)
        reasons.push(`${f.completedProjects} completed projects`);
      if (f.isPro) reasons.push("Pro Freelancer");

      return { ...f, matchScore, matchedSkills, reasons };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}

// ── Project scoping ──────────────────────────────────────────────────────────────

export function generateScopingResult(
  title: string,
  description: string,
  skills: string
): ScopingResult {
  const text = `${title} ${description} ${skills}`.toLowerCase();

  const isAIData = /ai|ml|llm|rag|machine learning|data science|analytics|tensorflow|pytorch/i.test(text);
  const isMobile = /mobile|ios|android|react native|swift|kotlin|flutter/i.test(text);
  const isDesign = /design|figma|brand|ui|ux|motion|webflow/i.test(text);
  const isEcommerce = /ecommerce|e-commerce|shop|store|woocommerce|shopify/i.test(text);
  const isBackend = /api|backend|server|database|node|django|postgres|mongo/i.test(text);

  if (isAIData) {
    return {
      deliverables: [
        "Data pipeline & model architecture",
        "AI/ML model training & evaluation",
        "API endpoints for predictions",
        "Dashboard or reporting interface",
        "Documentation & deployment",
      ],
      timeline: "6–10 weeks",
      budgetRange: "$8,000–$18,000",
      skills: ["Python", "TensorFlow/PyTorch", "SQL", "REST APIs", "Cloud (AWS/GCP)"],
      teamSize: "2–3 engineers",
      complexity: "High",
    };
  }
  if (isMobile) {
    return {
      deliverables: [
        "iOS & Android app (React Native or native)",
        "Auth & user management",
        "Core feature screens",
        "Push notifications",
        "App store submission",
      ],
      timeline: "8–12 weeks",
      budgetRange: "$10,000–$25,000",
      skills: ["React Native / Swift / Kotlin", "Firebase", "REST APIs", "UI/UX"],
      teamSize: "2–4 developers",
      complexity: "High",
    };
  }
  if (isDesign) {
    return {
      deliverables: [
        "Brand identity (logo, colours, typography)",
        "Design system & component library",
        "Figma prototype",
        "Style guide & handoff docs",
      ],
      timeline: "3–5 weeks",
      budgetRange: "$4,000–$10,000",
      skills: ["Figma", "After Effects", "Brand strategy"],
      teamSize: "1–2 designers",
      complexity: "Medium",
    };
  }
  if (isEcommerce) {
    return {
      deliverables: [
        "Product catalogue & search",
        "Cart & checkout flow",
        "Payment integration",
        "Order management dashboard",
        "SEO & analytics setup",
      ],
      timeline: "6–10 weeks",
      budgetRange: "$7,000–$15,000",
      skills: ["Next.js / React", "Node.js", "Postgres / MongoDB", "Stripe", "Tailwind"],
      teamSize: "2–3 developers",
      complexity: "Medium",
    };
  }
  if (isBackend) {
    return {
      deliverables: [
        "RESTful or GraphQL API",
        "Database schema & migrations",
        "Auth & authorisation",
        "Unit & integration tests",
        "Deployment (Docker / cloud)",
      ],
      timeline: "4–7 weeks",
      budgetRange: "$5,000–$12,000",
      skills: ["Node.js / Python", "PostgreSQL / MongoDB", "REST / GraphQL", "Docker"],
      teamSize: "1–2 backend engineers",
      complexity: "Medium",
    };
  }

  // Generic SaaS / web app
  return {
    deliverables: [
      "Responsive web application",
      "User auth & dashboard",
      "Core feature modules",
      "Admin panel",
      "Deployment & documentation",
    ],
    timeline: "5–8 weeks",
    budgetRange: "$6,000–$14,000",
    skills: ["React / Next.js", "Node.js", "PostgreSQL / MongoDB", "Tailwind CSS"],
    teamSize: "2–3 developers",
    complexity: "Medium",
  };
}

// ── Portfolio reviewer ────────────────────────────────────────────────────────────

export function analyzePortfolio(
  projects: Array<{
    title: string;
    description: string;
    liveUrl?: string;
    githubUrl?: string;
  }>
): PortfolioSuggestion[] {
  const suggestions: PortfolioSuggestion[] = [];

  const shortDesc = projects.filter((p) => p.description.length < 100);
  if (shortDesc.length > 0) {
    suggestions.push({
      tip:
        shortDesc.length === projects.length
          ? `All ${projects.length} descriptions are under 100 characters — add detail, context and measurable impact`
          : `${shortDesc.length} description${shortDesc.length > 1 ? "s are" : " is"} too short: ${shortDesc.slice(0, 2).map((p) => `"${p.title}"`).join(", ")}`,
      impact: "+12 pts",
      severity: "high",
    });
  }

  const noMetrics = projects.filter(
    (p) => !/\d+[%×xk]|\d+\s*(users|clients|hours|days|weeks|ms)/i.test(p.description)
  );
  if (noMetrics.length > 0) {
    const named = noMetrics.slice(0, 2).map((p) => `"${p.title}"`).join(" and ");
    suggestions.push({
      tip: `Add measurable outcomes to ${named} (e.g. '40% faster load', '10k users', '2× ROI')`,
      impact: "+9 pts",
      severity: "high",
    });
  }

  const noLive = projects.filter(
    (p) => !p.liveUrl || p.liveUrl === "#" || p.liveUrl === ""
  );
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

// ── Proposal scoring ─────────────────────────────────────────────────────────────

export function scoreProposal(
  coverLetter: string,
  bid: string,
  projectSkills: string[],
  freelancerSkills: string[],
  budgetRange: string
): ProposalScores {
  // Relevance: skill overlap
  const wanted = projectSkills.map((s) => s.toLowerCase());
  const has = freelancerSkills.map((s) => s.toLowerCase());
  const overlap = wanted.filter((w) => has.some((h) => h.includes(w) || w.includes(h)));
  const relevance = wanted.length > 0
    ? Math.min(100, 50 + Math.round((overlap.length / wanted.length) * 50))
    : 70;

  // Clarity: word count + specific keywords
  const words = coverLetter.split(/\s+/).filter(Boolean).length;
  const hasDeliverables = /deliver|milestone|week|timeline|specific|measur/i.test(coverLetter);
  const hasTechTerms = /react|node|python|typescript|api|database|deploy/i.test(coverLetter);
  let clarity = Math.min(100, 40 + Math.min(words, 80) * 0.4);
  if (hasDeliverables) clarity = Math.min(100, clarity + 15);
  if (hasTechTerms) clarity = Math.min(100, clarity + 10);

  // Value: parse bid vs budget ceiling
  const bidNum = parseInt(bid.replace(/[^0-9]/g, ""), 10) || 0;
  const budgetMatch = budgetRange.match(/\$?([\d,]+)/g);
  const budgetCeiling = budgetMatch
    ? parseInt(budgetMatch[budgetMatch.length - 1].replace(/[^0-9]/g, ""), 10)
    : 10000;
  let value = 70;
  if (bidNum > 0 && budgetCeiling > 0) {
    const ratio = bidNum / budgetCeiling;
    value = ratio <= 0.8 ? 90 : ratio <= 1.0 ? 80 : ratio <= 1.2 ? 65 : 50;
  }

  const overall = Math.round(relevance * 0.45 + clarity * 0.3 + value * 0.25);
  return {
    overall,
    relevance: Math.round(relevance),
    clarity: Math.round(clarity),
    value: Math.round(value),
  };
}

// ── Skill quiz bank ───────────────────────────────────────────────────────────────

const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  TypeScript: [
    { q: "Which utility type makes all properties of T optional?", opts: ["Partial<T>", "Required<T>", "Readonly<T>", "Pick<T,K>"], answer: 0 },
    { q: "What does the 'infer' keyword do in conditional types?", opts: ["Extracts a type from a conditional branch", "Narrows a union type", "Creates a generic alias", "Merges two types"], answer: 0 },
    { q: "Which keyword is used for type guards in function return types?", opts: ["is", "as", "in", "keyof"], answer: 0 },
    { q: "What happens to 'never' in a union type?", opts: ["It is removed from the union", "It converts to any", "It widens to unknown", "It throws at runtime"], answer: 0 },
    { q: "Which maps over an object type's keys to produce a new type?", opts: ["Mapped types {[K in keyof T]: ...}", "Record<K,V>", "Extract<T,U>", "ReturnType<T>"], answer: 0 },
    { q: "What is the key difference between 'unknown' and 'any'?", opts: ["unknown requires type-narrowing before use", "unknown allows any operation like any", "any is stricter than unknown", "They are identical"], answer: 0 },
    { q: "Which utility type extracts the return type of a function?", opts: ["ReturnType<T>", "Parameters<T>", "ConstructorParameters<T>", "ThisType<T>"], answer: 0 },
    { q: "What does the 'satisfies' operator (TS 4.9+) do?", opts: ["Validates a value matches a type without widening", "Asserts the type at runtime", "Creates a type alias", "Merges two interfaces"], answer: 0 },
    { q: "How are template literal types written in TypeScript?", opts: ["`${string}Suffix` as a type", '"prefix" + string', "interpolate(string)", "StringTemplate<Prefix>"], answer: 0 },
    { q: "What is a discriminated union?", opts: ["A union where members share a common literal property for narrowing", "A union of primitive types only", "A union excluding null/undefined", "An intersection of two types"], answer: 0 },
  ],
  React: [
    { q: "Which hook is equivalent to componentDidMount?", opts: ["useEffect with []", "useState", "useRef", "useCallback"], answer: 0 },
    { q: "What is the correct way to update state based on previous value?", opts: ["setState(prev => prev + 1)", "setState(state + 1)", "setState = state + 1", "None of these"], answer: 0 },
    { q: "Which prevents a child component from re-rendering unnecessarily?", opts: ["React.memo", "useMemo", "useCallback", "useRef"], answer: 0 },
    { q: "What distinguishes useLayoutEffect from useEffect?", opts: ["Runs synchronously after DOM mutations, before paint", "Runs after the browser paints", "Only runs once", "No difference"], answer: 0 },
    { q: "Which pattern avoids prop drilling for deeply nested components?", opts: ["Context API", "useRef", "useReducer", "Component composition"], answer: 0 },
    { q: "Which hook returns a mutable container that doesn't cause re-renders?", opts: ["useRef", "useState", "useMemo", "useContext"], answer: 0 },
    { q: "What does the key prop in lists do?", opts: ["Helps React identify which items changed, were added, or removed", "Sets the element ID", "Defines render order", "Prevents re-mounting"], answer: 0 },
    { q: "What is React.lazy() used for?", opts: ["Code-splitting by dynamically importing a component", "Delaying component mount", "Debouncing state updates", "Lazy-evaluating computations"], answer: 0 },
    { q: "When should you prefer useReducer over useState?", opts: ["When state logic is complex or depends on multiple sub-values", "Always, for better performance", "Only in class components", "When state is a primitive"], answer: 0 },
    { q: "What is the purpose of React.StrictMode?", opts: ["Double-invokes lifecycle methods in dev to surface side-effect bugs", "Enables strict TypeScript checking", "Adds runtime prop-type validation", "Prevents unsafe DOM mutations"], answer: 0 },
  ],
  "Next.js": [
    { q: "Which function fetches data at build time in Next.js?", opts: ["getStaticProps", "getServerSideProps", "useEffect", "getInitialProps"], answer: 0 },
    { q: "What does the App Router use for server-side data fetching?", opts: ["async Server Components", "getServerSideProps", "SWR", "React Query"], answer: 0 },
    { q: "Which file defines the root layout in Next.js App Router?", opts: ["app/layout.tsx", "pages/_app.tsx", "app/page.tsx", "src/root.tsx"], answer: 0 },
    { q: "What is the purpose of next/image?", opts: ["Automatic optimisation and lazy loading", "SVG rendering", "Icon library", "CSS-in-JS"], answer: 0 },
    { q: "Which directive marks a component as client-side in App Router?", opts: ["'use client'", "'use server'", "export client", "#client"], answer: 0 },
    { q: "What is Incremental Static Regeneration (ISR)?", opts: ["Re-building specific pages in the background after a revalidate interval", "Hydrating static HTML client-side", "Fetching all pages at build time", "A client-side caching strategy"], answer: 0 },
    { q: "What do Server Actions enable in Next.js App Router?", opts: ["Functions that execute on the server callable from the client", "SSR for all components", "Node.js-only modules in the browser", "Disabling client components"], answer: 0 },
    { q: "What is the role of next/link?", opts: ["Client-side navigation with prefetching for faster transitions", "Creates anchor tags for external URLs", "Manages SEO meta tags", "Wraps anchor tags for analytics"], answer: 0 },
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

const GENERIC: QuizQuestion[] = [
  { q: "Which principle states each module should have a single reason to change?", opts: ["Single Responsibility Principle", "Open/Closed Principle", "DRY", "YAGNI"], answer: 0 },
  { q: "Which data structure gives O(1) average-case lookup?", opts: ["Hash Map", "Linked List", "Binary Search Tree", "Stack"], answer: 0 },
  { q: "What does 'idempotent' mean in API design?", opts: ["Same result no matter how many times called", "Runs only once", "Requires authentication", "Returns no body"], answer: 0 },
  { q: "Which testing strategy verifies units in isolation?", opts: ["Unit testing", "Integration testing", "End-to-end testing", "Load testing"], answer: 0 },
  { q: "What is the purpose of dependency injection?", opts: ["Decouple object creation from its use", "Inject CSS at runtime", "Speed up tests", "Manage global state"], answer: 0 },
  { q: "What does SOLID stand for?", opts: ["Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion", "Simple, Open, Lean, Incremental, Documented", "Scalable, Object-oriented, Layered, Integrated, Distributed", "Sequential, Observable, Linked, Immutable, Deterministic"], answer: 0 },
  { q: "What is the CAP theorem?", opts: ["A distributed system can guarantee at most 2 of: Consistency, Availability, Partition tolerance", "CPU, Async, and Parallelism tradeoffs", "Compression, Authentication, Permissions", "Caching, Aggregation, Persistence"], answer: 0 },
  { q: "Which HTTP method is both safe and idempotent?", opts: ["GET", "POST", "DELETE", "PATCH"], answer: 0 },
  { q: "What does Big O notation describe?", opts: ["Upper bound on algorithm growth rate as input size increases", "Exact runtime in milliseconds", "Memory allocation in bytes", "Number of function calls"], answer: 0 },
  { q: "What is the purpose of a message queue in distributed systems?", opts: ["Decouples producers from consumers to handle varying throughput", "Stores user session data", "Manages database migrations", "Compresses API payloads"], answer: 0 },
];

export function getQuiz(skillName: string): QuizQuestion[] {
  const key = Object.keys(QUIZ_BANK).find(
    (k) => k.toLowerCase() === skillName.toLowerCase()
  );
  return key ? QUIZ_BANK[key] : GENERIC;
}
