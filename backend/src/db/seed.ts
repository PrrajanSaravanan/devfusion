/**
 * Seed script — populates MongoDB with all mock data from the frontend.
 * Run: npm run seed (or: npx tsx src/db/seed.ts)
 * Idempotent: clears collections first, then re-inserts.
 */
import "dotenv/config";
import mongoose, { Types } from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./connect.js";
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";
import { Portfolio } from "../models/Portfolio.js";
import { Proposal } from "../models/Proposal.js";
import { Contract } from "../models/Contract.js";
import { Transaction } from "../models/Transaction.js";
import { Message } from "../models/Message.js";
import { SavedFreelancer } from "../models/SavedFreelancer.js";
import { CommunityPost } from "../models/CommunityPost.js";
import { Review } from "../models/Review.js";

// ── Users ────────────────────────────────────────────────────────────────────────

const FREELANCER_USERS = [
  {
    email: "alex@talentstage.io",
    name: "Alex Kim",
    title: "Full-Stack Engineer",
    avatar: "AK",
    role: "freelancer" as const,
    rating: 4.9,
    reviews: 118,
    hourlyRate: 120,
    match: 96,
    isVerified: true,
    available: true,
    location: "San Francisco, CA",
    bio: "Full-stack engineer specialising in SaaS products with React, TypeScript, and Node.js. 8+ years shipping production apps.",
    category: "Engineering",
    completedProjects: 84,
    responseTime: "< 2h",
    topSkills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL"],
    skills: [
      { name: "TypeScript", level: "Expert" as const, verified: true, verifiedDate: "2025-05-12", score: 94 },
      { name: "React", level: "Expert" as const, verified: true, verifiedDate: "2025-04-20", score: 97 },
      { name: "Next.js", level: "Advanced" as const, verified: true, verifiedDate: "2025-03-15", score: 91 },
      { name: "PostgreSQL", level: "Advanced" as const, verified: false },
      { name: "GraphQL", level: "Intermediate" as const, verified: false },
      { name: "Docker", level: "Intermediate" as const, verified: true, verifiedDate: "2025-02-10", score: 86 },
      { name: "Python", level: "Intermediate" as const, verified: false },
      { name: "AWS", level: "Beginner" as const, verified: false },
    ],
  },
  {
    email: "aria@talentstage.io",
    name: "Aria Okafor",
    title: "Senior Product Designer",
    avatar: "AO",
    role: "freelancer" as const,
    rating: 4.9,
    reviews: 132,
    hourlyRate: 95,
    match: 96,
    isVerified: true,
    available: true,
    location: "Lagos, NG",
    bio: "Designing fintech and AI products for 8+ years.",
    category: "Design",
    completedProjects: 89,
    responseTime: "< 2h",
    topSkills: ["Figma", "Design Systems", "Webflow"],
    skills: [
      { name: "Figma", level: "Expert" as const, verified: true, verifiedDate: "2025-04-01", score: 96 },
      { name: "Design Systems", level: "Expert" as const, verified: true, verifiedDate: "2025-03-01", score: 93 },
    ],
  },
  {
    email: "mateo@talentstage.io",
    name: "Mateo Rivera",
    title: "Full-Stack Engineer",
    avatar: "MR",
    role: "freelancer" as const,
    rating: 4.8,
    reviews: 89,
    hourlyRate: 110,
    match: 92,
    isVerified: true,
    available: true,
    location: "Madrid, ES",
    bio: "Shipping SaaS products with React + Node.",
    category: "Engineering",
    completedProjects: 67,
    responseTime: "< 1h",
    topSkills: ["Next.js", "TypeScript", "Postgres"],
    skills: [
      { name: "Next.js", level: "Expert" as const, verified: true, verifiedDate: "2025-05-01", score: 92 },
      { name: "TypeScript", level: "Expert" as const, verified: true, verifiedDate: "2025-04-10", score: 95 },
    ],
  },
  {
    email: "yuki@talentstage.io",
    name: "Yuki Tanaka",
    title: "AI/ML Engineer",
    avatar: "YT",
    role: "freelancer" as const,
    rating: 5.0,
    reviews: 47,
    hourlyRate: 140,
    match: 98,
    isVerified: true,
    available: false,
    location: "Tokyo, JP",
    bio: "Fine-tuning LLMs and building agentic systems.",
    category: "AI/ML",
    completedProjects: 34,
    responseTime: "< 4h",
    topSkills: ["PyTorch", "LLMs", "RAG"],
    skills: [
      { name: "Python", level: "Expert" as const, verified: true, verifiedDate: "2025-05-01", score: 98 },
      { name: "PyTorch", level: "Expert" as const, verified: true, verifiedDate: "2025-04-15", score: 97 },
    ],
  },
  {
    email: "lina@talentstage.io",
    name: "Lina Haddad",
    title: "Brand & Motion Designer",
    avatar: "LH",
    role: "freelancer" as const,
    rating: 4.7,
    reviews: 71,
    hourlyRate: 80,
    match: 88,
    isVerified: false,
    available: true,
    location: "Beirut, LB",
    bio: "Crafting brand systems with motion.",
    category: "Design",
    completedProjects: 52,
    responseTime: "< 3h",
    topSkills: ["After Effects", "Brand", "3D"],
    skills: [],
  },
  {
    email: "devon@talentstage.io",
    name: "Devon Park",
    title: "Mobile Engineer",
    avatar: "DP",
    role: "freelancer" as const,
    rating: 4.9,
    reviews: 105,
    hourlyRate: 100,
    match: 91,
    isVerified: true,
    available: true,
    location: "Seoul, KR",
    bio: "Building beautiful cross-platform apps.",
    category: "Engineering",
    completedProjects: 78,
    responseTime: "< 2h",
    topSkills: ["React Native", "Swift", "Kotlin"],
    skills: [],
  },
  {
    email: "sara@talentstage.io",
    name: "Sara Bloom",
    title: "Webflow & SEO Specialist",
    avatar: "SB",
    role: "freelancer" as const,
    rating: 4.6,
    reviews: 54,
    hourlyRate: 65,
    match: 84,
    isVerified: true,
    available: true,
    location: "Berlin, DE",
    bio: "Webflow sites that convert and rank.",
    category: "Marketing",
    completedProjects: 43,
    responseTime: "< 2h",
    topSkills: ["Webflow", "SEO", "CMS"],
    skills: [],
  },
  {
    email: "kai@talentstage.io",
    name: "Kai Müller",
    title: "Blockchain Developer",
    avatar: "KM",
    role: "freelancer" as const,
    rating: 4.8,
    reviews: 38,
    hourlyRate: 130,
    match: 87,
    isVerified: true,
    available: true,
    location: "Zürich, CH",
    bio: "Building DeFi protocols and smart contracts.",
    category: "Engineering",
    completedProjects: 29,
    responseTime: "< 6h",
    topSkills: ["Solidity", "Web3.js", "Rust"],
    skills: [],
  },
  {
    email: "priya@talentstage.io",
    name: "Priya Nair",
    title: "Data Scientist",
    avatar: "PN",
    role: "freelancer" as const,
    rating: 4.9,
    reviews: 66,
    hourlyRate: 115,
    match: 94,
    isVerified: true,
    available: true,
    location: "Bangalore, IN",
    bio: "Turning raw data into business intelligence.",
    category: "AI/ML",
    completedProjects: 51,
    responseTime: "< 3h",
    topSkills: ["Python", "TensorFlow", "SQL"],
    skills: [],
  },
  {
    email: "carlos@talentstage.io",
    name: "Carlos Mendes",
    title: "DevOps / Cloud Architect",
    avatar: "CM",
    role: "freelancer" as const,
    rating: 4.7,
    reviews: 82,
    hourlyRate: 120,
    match: 89,
    isVerified: true,
    available: false,
    location: "São Paulo, BR",
    bio: "Scaling infra for high-growth startups.",
    category: "Engineering",
    completedProjects: 61,
    responseTime: "< 4h",
    topSkills: ["Kubernetes", "AWS", "Terraform"],
    skills: [],
  },
  {
    email: "sana@talentstage.io",
    name: "Sana Khalil",
    title: "UX Researcher & Strategist",
    avatar: "SK",
    role: "freelancer" as const,
    rating: 4.8,
    reviews: 43,
    hourlyRate: 85,
    match: 90,
    isVerified: true,
    available: true,
    location: "Dubai, AE",
    bio: "Evidence-based design that users love.",
    category: "Design",
    completedProjects: 36,
    responseTime: "< 2h",
    topSkills: ["User Research", "Figma", "Analytics"],
    skills: [],
  },
];

const CLIENT_USERS = [
  {
    email: "client@talentstage.io",
    name: "Jordan Blake",
    title: "Hiring Manager",
    avatar: "JB",
    role: "client" as const,
    rating: 0,
    reviews: 0,
    hourlyRate: 0,
    match: 0,
    isVerified: false,
    available: true,
    location: "New York, US",
    bio: "Head of Product at Lumen Labs.",
    category: "",
    completedProjects: 0,
    responseTime: "< 4h",
    topSkills: [],
    skills: [],
  },
];

// ── Project data ──────────────────────────────────────────────────────────────────

const PROJECTS_DATA = [
  { title: "Build an AI dashboard for analytics SaaS", budget: "$8k–$12k", skills: ["Next.js", "Recharts", "Tailwind"], deadline: "6 weeks", type: "Fixed" as const, description: "Modern dashboard with charts, filters, and AI insights panel. Must be production-ready.", category: "Engineering", complexity: "High" as const, featured: true },
  { title: "Brand identity for fintech launch", budget: "$4k–$6k", skills: ["Brand", "Logo", "Guidelines"], deadline: "3 weeks", type: "Fixed" as const, description: "Logo, palette, type system, and brand book for Series A fintech startup.", category: "Design", complexity: "Medium" as const },
  { title: "Mobile app for habit coaching", budget: "$75/hr", skills: ["React Native", "Firebase"], deadline: "Ongoing", type: "Hourly" as const, description: "iOS + Android with streaks, social, and notifications. Long-term engagement.", category: "Engineering", complexity: "High" as const },
  { title: "RAG chatbot over product docs", budget: "$5k–$9k", skills: ["LLMs", "Python", "Vector DB"], deadline: "4 weeks", type: "Fixed" as const, description: "Embed product docs with hybrid search, eval harness, and Slack integration.", category: "AI/ML", complexity: "High" as const, featured: true },
  { title: "Webflow rebuild + SEO", budget: "$3k–$5k", skills: ["Webflow", "SEO", "Copy"], deadline: "2 weeks", type: "Fixed" as const, description: "Move from WordPress to Webflow with CMS and full SEO audit.", category: "Marketing", complexity: "Low" as const },
  { title: "Design system for B2B SaaS", budget: "$7k–$11k", skills: ["Figma", "Design Systems", "React"], deadline: "8 weeks", type: "Fixed" as const, description: "Comprehensive component library, tokens, and Figma + code handoff.", category: "Design", complexity: "High" as const },
  { title: "Kubernetes migration for startup", budget: "$90/hr", skills: ["Kubernetes", "AWS", "CI/CD"], deadline: "Ongoing", type: "Hourly" as const, description: "Migrate from bare EC2 to EKS with Helm, Argo, and observability stack.", category: "Engineering", complexity: "High" as const },
  { title: "Market research & UX strategy", budget: "$2k–$4k", skills: ["User Research", "Analytics", "Figma"], deadline: "3 weeks", type: "Fixed" as const, description: "Competitor analysis, user interviews, and strategic UX roadmap.", category: "Design", complexity: "Medium" as const },
];

// ── Portfolio data ─────────────────────────────────────────────────────────────────

const PORTFOLIO_DATA = [
  { title: "FinanceAI Dashboard", description: "Real-time analytics platform with AI-powered insights for investment firms.", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80", tech: ["Next.js", "TypeScript", "Recharts", "OpenAI"], category: "Engineering", aiScore: 94, liveUrl: "#", githubUrl: "#" },
  { title: "Nova Brand System", description: "Complete brand identity for a Series B SaaS company — logo, tokens, motion guidelines.", image: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&q=80", tech: ["Figma", "After Effects", "Design Tokens"], category: "Design", aiScore: 91, liveUrl: "#" },
  { title: "HabitFlow Mobile App", description: "Cross-platform habit tracking app with social features and AI coaching.", image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80", tech: ["React Native", "Firebase", "TypeScript"], category: "Engineering", aiScore: 88, liveUrl: "#", githubUrl: "#" },
  { title: "RAG Knowledge Base", description: "Enterprise knowledge base with hybrid search, eval harness, and Slack integration.", image: "https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&q=80", tech: ["Python", "LangChain", "Pinecone", "FastAPI"], category: "AI/ML", aiScore: 96, githubUrl: "#" },
];

// ── Community posts ────────────────────────────────────────────────────────────────

const COMMUNITY_DATA = [
  { body: "Just shipped a Next.js + Postgres template with auth + billing baked in. Completely free. Link in comments 👇", tags: ["Next.js", "Open Source"] },
  { body: "Hot take: evals matter more than fine-tuning for most RAG applications. Here's why…", tags: ["AI/ML", "RAG"] },
  { body: "Design system thread 🧵 — tokens that actually scale across 50+ components without breaking anything.", tags: ["Design Systems", "Figma"] },
  { body: "My Webflow site went from 45 to 92 PageSpeed. Here are the exact optimisations I used:", tags: ["Webflow", "SEO"] },
];

// ── Main seed function ──────────────────────────────────────────────────────────────

async function seed() {
  const PASSWORD_HASH = await bcrypt.hash("password123", 10);

  await connectDB();
  console.log("🌱  Seeding database…");

  // Clear
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Portfolio.deleteMany({}),
    Proposal.deleteMany({}),
    Contract.deleteMany({}),
    Transaction.deleteMany({}),
    Message.deleteMany({}),
    SavedFreelancer.deleteMany({}),
    CommunityPost.deleteMany({}),
    Review.deleteMany({}),
  ]);
  console.log("   ✓ Cleared existing data");

  // Users
  const allUserData = [...FREELANCER_USERS, ...CLIENT_USERS].map((u) => ({
    ...u,
    passwordHash: PASSWORD_HASH,
    skills: (u.skills ?? []).map((s) => ({ ...s, _id: new Types.ObjectId() })),
  }));
  const users = await User.insertMany(allUserData);
  const userMap = new Map(users.map((u) => [u.email, u]));
  console.log(`   ✓ Created ${users.length} users`);

  const alexUser = userMap.get("alex@talentstage.io")!;
  const clientUser = userMap.get("client@talentstage.io")!;
  const mateoUser = userMap.get("mateo@talentstage.io")!;
  const yukiUser = userMap.get("yuki@talentstage.io")!;
  const ariaUser = userMap.get("aria@talentstage.io")!;
  const priyaUser = userMap.get("priya@talentstage.io")!;
  const devonUser = userMap.get("devon@talentstage.io")!;
  const saraUser = userMap.get("sara@talentstage.io")!;

  // Projects (all posted by the demo client)
  const projectDocs = await Project.insertMany(
    PROJECTS_DATA.map((p) => ({ ...p, postedBy: clientUser._id, proposalsCount: Math.floor(Math.random() * 20) + 5 }))
  );
  const projectMap = new Map(projectDocs.map((p) => [p.title, p]));
  console.log(`   ✓ Created ${projectDocs.length} projects`);

  // Portfolio for Alex
  await Portfolio.insertMany(PORTFOLIO_DATA.map((p) => ({ ...p, user: alexUser._id })));
  console.log(`   ✓ Created ${PORTFOLIO_DATA.length} portfolio items`);

  // Proposals: multiple freelancers bid on the AI Dashboard project
  const aiDashboardProject = projectMap.get("Build an AI dashboard for analytics SaaS")!;
  await Proposal.insertMany([
    {
      project: aiDashboardProject._id,
      freelancer: alexUser._id,
      status: "Pending",
      bid: "$9,500",
      timeline: "5 weeks",
      coverLetter: "I specialize in Next.js and TypeScript and have shipped 3 similar SaaS analytics dashboards. I'll deliver a production-ready product with Recharts integration, real-time data pipeline hooks, and an AI insights panel.",
      deliverables: ["Responsive Next.js dashboard", "Recharts + data pipeline", "AI insights panel", "Auth & role-based access", "Deployment + docs"],
      aiScore: 89,
      relevance: 94,
      clarity: 91,
      value: 86,
    },
    {
      project: aiDashboardProject._id,
      freelancer: yukiUser._id,
      status: "Pending",
      bid: "$13,500",
      timeline: "6 weeks",
      coverLetter: "As an AI/ML engineer I can architect the entire insights layer — anomaly detection, trend forecasting, and natural language query on your data.",
      deliverables: ["AI anomaly detection module", "Trend forecasting engine", "NL query interface", "Dashboard integration", "Model monitoring"],
      aiScore: 77,
      relevance: 76,
      clarity: 88,
      value: 56,
    },
    {
      project: aiDashboardProject._id,
      freelancer: priyaUser._id,
      status: "Pending",
      bid: "$10,200",
      timeline: "5 weeks",
      coverLetter: "My background in data science gives me an edge on the analytics and AI insights side. I've used Recharts and Tailwind in prior projects.",
      deliverables: ["Data pipeline architecture", "Statistical models", "Recharts visualisations", "AI insights algorithm", "Performance view"],
      aiScore: 76,
      relevance: 72,
      clarity: 83,
      value: 73,
    },
    {
      project: aiDashboardProject._id,
      freelancer: ariaUser._id,
      status: "Pending",
      bid: "$8,200",
      timeline: "4 weeks",
      coverLetter: "I design data-heavy products for fintech and AI companies. I'll build the UX system, wireframes, and Figma handoff ready for engineering.",
      deliverables: ["UX research + wireframes", "Design system + tokens", "Figma component library", "Clickable prototype", "Frontend supervision"],
      aiScore: 73,
      relevance: 68,
      clarity: 79,
      value: 80,
    },
    {
      project: aiDashboardProject._id,
      freelancer: devonUser._id,
      status: "Pending",
      bid: "$7,500",
      timeline: "5 weeks",
      coverLetter: "I'm a React engineer comfortable with various frontend stacks. I can build out the dashboard frontend and wire up your charts to the backend.",
      deliverables: ["Frontend React build", "Chart components", "Responsive layout", "API integration", "Testing"],
      aiScore: 69,
      relevance: 61,
      clarity: 65,
      value: 85,
    },
    {
      project: aiDashboardProject._id,
      freelancer: saraUser._id,
      status: "Pending",
      bid: "$6,000",
      timeline: "3 weeks",
      coverLetter: "I build Webflow sites with CMS and SEO. I'm a quick learner and can help with the frontend presentation layer.",
      deliverables: ["Front-end layout", "CMS content setup", "SEO optimisation", "Analytics tracking"],
      aiScore: 55,
      relevance: 36,
      clarity: 53,
      value: 91,
    },
  ]);

  // Alex's own proposal history (other projects)
  const ragProject = projectMap.get("RAG chatbot over product docs")!;
  const designSystemProject = projectMap.get("Design system for B2B SaaS")!;
  await Proposal.insertMany([
    {
      project: ragProject._id,
      freelancer: alexUser._id,
      status: "Accepted",
      bid: "$7,200",
      timeline: "4 weeks",
      coverLetter: "I have experience building RAG systems with LangChain and can deliver a production-ready chatbot with hybrid search.",
      deliverables: ["RAG pipeline", "Slack integration", "Eval harness", "Admin dashboard"],
      aiScore: 94,
      relevance: 95,
      clarity: 96,
      value: 91,
    },
    {
      project: designSystemProject._id,
      freelancer: alexUser._id,
      status: "Pending",
      bid: "$8,800",
      timeline: "7 weeks",
      coverLetter: "I've built design systems in Figma and React for multiple SaaS companies. Happy to do a discovery call first.",
      deliverables: ["Figma library", "React component library", "Token system", "Storybook docs"],
      aiScore: 79,
      relevance: 76,
      clarity: 82,
      value: 79,
    },
  ]);
  console.log("   ✓ Created proposals");

  // Contracts
  const contracts = await Contract.insertMany([
    {
      project: aiDashboardProject._id,
      client: clientUser._id,
      freelancer: alexUser._id,
      projectTitle: "AI Dashboard for Analytics SaaS",
      status: "Active",
      budget: "$10,000",
      paid: 4000,
      milestones: 5,
      completedMilestones: 2,
      deadline: "2025-07-15",
      startDate: "2025-06-01",
    },
    {
      project: ragProject._id,
      client: clientUser._id,
      freelancer: alexUser._id,
      projectTitle: "RAG Chatbot over Product Docs",
      status: "Completed",
      budget: "$7,200",
      paid: 7200,
      milestones: 3,
      completedMilestones: 3,
      deadline: "2025-05-20",
      startDate: "2025-04-15",
    },
  ]);
  console.log("   ✓ Created contracts");

  // Reviews (client reviews Alex for completed RAG contract)
  const completedContract = contracts.find((c) => (c as any).status === "Completed")!;
  await Review.insertMany([
    {
      contract: completedContract._id,
      reviewer: clientUser._id,
      reviewee: alexUser._id,
      rating: 5,
      comment: "Alex delivered exceptional work — clean code, on time, and went beyond the brief. Highly recommend!",
      tags: ["Fast delivery", "Great communication", "Expert-level work"],
    },
    {
      contract: completedContract._id,
      reviewer: alexUser._id,
      reviewee: clientUser._id,
      rating: 5,
      comment: "Jordan was a pleasure to work with — clear requirements, prompt feedback, and fair pay.",
      tags: ["Clear brief", "Pays on time", "Responsive"],
    },
  ]);
  // Update ratings on users
  await Promise.all([
    User.findByIdAndUpdate(alexUser._id, { rating: 5.0, reviews: 1 }),
    User.findByIdAndUpdate(clientUser._id, { rating: 5.0, reviews: 1 }),
  ]);
  console.log("   ✓ Created reviews");

  // Transactions for Alex
  await Transaction.insertMany([
    { user: alexUser._id, type: "Payment", amount: 2000, project: "AI Dashboard", description: "Milestone 1 — wireframes approved", status: "Completed" },
    { user: alexUser._id, type: "Payment", amount: 2000, project: "AI Dashboard", description: "Milestone 2 — data pipeline shipped", status: "Completed" },
    { user: alexUser._id, type: "Payment", amount: 7200, project: "RAG Chatbot", description: "Project completed", status: "Completed" },
    { user: alexUser._id, type: "Withdrawal", amount: 4000, project: "Bank Transfer", description: "Withdrawal to Wise account", status: "Processing" },
    { user: alexUser._id, type: "Payment", amount: 1500, project: "AI Dashboard", description: "Advance payment", status: "Completed" },
  ]);
  console.log("   ✓ Created transactions");

  // Messages between Alex and client
  const msgs = [
    { sender: clientUser._id, receiver: alexUser._id, content: "Hey! Loved your proposal. Can we jump on a call?", read: true },
    { sender: alexUser._id, receiver: clientUser._id, content: "Absolutely! I'm free tomorrow 2–4pm EST.", read: true },
    { sender: clientUser._id, receiver: alexUser._id, content: "Perfect. Sending v2 of the dashboard design now 👇", read: false },
    { sender: yukiUser._id, receiver: alexUser._id, content: "Eval results look great — 94% accuracy!", read: false },
    { sender: ariaUser._id, receiver: alexUser._id, content: "Brand board final version attached.", read: true },
  ];
  await Message.insertMany(msgs);
  console.log("   ✓ Created messages");

  // Saved freelancers (client has saved Alex, Mateo, Yuki)
  await SavedFreelancer.insertMany([
    { client: clientUser._id, freelancer: alexUser._id },
    { client: clientUser._id, freelancer: mateoUser._id },
    { client: clientUser._id, freelancer: yukiUser._id },
  ]);
  console.log("   ✓ Created saved freelancers");

  // Community posts
  const communityUsers = [mateoUser, yukiUser, ariaUser, saraUser];
  await CommunityPost.insertMany(
    COMMUNITY_DATA.map((p, i) => ({
      user: communityUsers[i]._id,
      body: p.body,
      tags: p.tags,
      likes: i % 2 === 0 ? [alexUser._id] : [],
      comments: [],
    }))
  );
  console.log("   ✓ Created community posts");

  console.log("\n✅  Seed complete!");
  console.log("\n📋  Demo accounts (password: password123):");
  console.log("   Freelancer : alex@talentstage.io");
  console.log("   Client     : client@talentstage.io");
  console.log("   + 10 freelancer accounts (aria@, mateo@, yuki@, lina@, devon@, sara@, kai@, priya@, carlos@, sana@)");
  console.log("   All @talentstage.io · password: password123\n");

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
