import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

// ── Types matching backend responses ─────────────────────────────────────────
export type ApiFreelancer = {
  _id: string;
  name: string;
  title: string;
  avatar: string;
  rating: number;
  reviews: number;
  hourlyRate: number;
  topSkills: string[];
  match: number;
  isVerified: boolean;
  available: boolean;
  location: string;
  bio: string;
  category: string;
  completedProjects: number;
  responseTime: string;
};

export type ApiProject = {
  _id: string;
  title: string;
  budget: string;
  skills: string[];
  deadline: string;
  proposalsCount: number;
  type: "Fixed" | "Hourly";
  description: string;
  category: string;
  complexity: "Low" | "Medium" | "High";
  postedBy: { _id: string; name: string };
  featured?: boolean;
  status: string;
};

export type ApiProposal = {
  _id: string;
  project: ApiProject | string;
  freelancer: ApiFreelancer | string;
  status: string;
  bid: number;
  timeline: string;
  coverLetter: string;
  deliverables: string[];
  aiScore?: number;
  relevance?: number;
  clarity?: number;
  value?: number;
  createdAt: string;
};

export type ApiContract = {
  _id: string;
  project: string;
  client: { _id: string; name: string; avatar: string };
  freelancer: { _id: string; name: string; avatar: string };
  projectTitle: string;
  status: "Active" | "Completed" | "Cancelled";
  budget: number;
  paid: number;
  milestones: number;
  completedMilestones: number;
  deadline: string;
  startDate: string;
};

export type ApiTransaction = {
  _id: string;
  type: "Payment" | "Withdrawal";
  amount: number;
  project?: string;
  description: string;
  status: "Completed" | "Processing" | "Failed";
  createdAt: string;
};

export type ApiMessage = {
  _id: string;
  sender: { _id: string; name: string; avatar: string };
  receiver: { _id: string; name: string; avatar: string };
  content: string;
  read: boolean;
  createdAt: string;
};

export type ApiPortfolio = {
  _id: string;
  user: string;
  title: string;
  description: string;
  image: string;
  tech: string[];
  category: string;
  aiScore?: number;
  liveUrl?: string;
  githubUrl?: string;
};

export type ApiCommunityPost = {
  _id: string;
  user: { _id: string; name: string; avatar: string };
  body: string;
  likes: string[];
  tags: string[];
  comments: { _id: string; user: { _id: string; name: string; avatar: string }; body: string; createdAt: string }[];
  createdAt: string;
};

// ── Freelancers ───────────────────────────────────────────────────────────────
export function useFreelancers(params?: {
  category?: string;
  skill?: string;
  search?: string;
  available?: boolean;
}) {
  const query = new URLSearchParams();
  if (params?.category && params.category !== "All") query.set("category", params.category);
  if (params?.skill) query.set("skill", params.skill);
  if (params?.search) query.set("search", params.search);
  if (params?.available !== undefined) query.set("available", String(params.available));
  const qs = query.toString();

  return useQuery({
    queryKey: ["freelancers", params],
    queryFn: () => api.get<ApiFreelancer[]>(`/users/freelancers${qs ? `?${qs}` : ""}`),
    staleTime: 60_000,
  });
}

export function useFreelancer(id: string) {
  return useQuery({
    queryKey: ["freelancer", id],
    queryFn: () => api.get<ApiFreelancer>(`/users/${id}`),
    enabled: !!id,
  });
}

// ── Projects ─────────────────────────────────────────────────────────────────
export function useProjects(params?: {
  category?: string;
  type?: string;
  complexity?: string;
  status?: string;
  featured?: boolean;
  search?: string;
}) {
  const query = new URLSearchParams();
  if (params?.category && params.category !== "All") query.set("category", params.category);
  if (params?.type) query.set("type", params.type);
  if (params?.complexity) query.set("complexity", params.complexity);
  if (params?.status) query.set("status", params.status);
  if (params?.featured) query.set("featured", "true");
  if (params?.search) query.set("search", params.search);
  const qs = query.toString();

  return useQuery({
    queryKey: ["projects", params],
    queryFn: () => api.get<ApiProject[]>(`/projects${qs ? `?${qs}` : ""}`),
    staleTime: 60_000,
  });
}

export function useMyProjects() {
  return useQuery({
    queryKey: ["projects", "mine"],
    queryFn: () => api.get<ApiProject[]>("/projects/mine"),
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<ApiProject>) => api.post<ApiProject>("/projects", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projects"] }),
  });
}

// ── Proposals ────────────────────────────────────────────────────────────────
export function useMyProposals() {
  return useQuery({
    queryKey: ["proposals", "mine"],
    queryFn: () => api.get<ApiProposal[]>("/proposals"),
  });
}

export function useProjectProposals(projectId: string) {
  return useQuery({
    queryKey: ["proposals", "project", projectId],
    queryFn: () => api.get<ApiProposal[]>(`/projects/${projectId}/proposals`),
    enabled: !!projectId,
  });
}

export function useSubmitProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { project: string; bid: number; timeline: string; coverLetter: string; deliverables?: string[] }) =>
      api.post<ApiProposal>("/proposals", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["proposals"] }),
  });
}

// ── Contracts ────────────────────────────────────────────────────────────────
export function useContracts() {
  return useQuery({
    queryKey: ["contracts"],
    queryFn: () => api.get<ApiContract[]>("/contracts"),
  });
}

// ── Earnings ─────────────────────────────────────────────────────────────────
export function useEarnings() {
  return useQuery({
    queryKey: ["earnings"],
    queryFn: () =>
      api.get<{
        total: number;
        pending: number;
        activeContracts: number;
        series: { month: string; amount: number }[];
      }>("/earnings"),
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: () => api.get<ApiTransaction[]>("/earnings/transactions"),
  });
}

// ── Messages ─────────────────────────────────────────────────────────────────
export function useConversations() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () =>
      api.get<{ partner: ApiFreelancer; lastMessage: ApiMessage; unread: number }[]>("/messages"),
    refetchInterval: 15_000,
  });
}

export function useConversation(userId: string) {
  return useQuery({
    queryKey: ["messages", userId],
    queryFn: () => api.get<ApiMessage[]>(`/messages/${userId}`),
    enabled: !!userId,
    refetchInterval: 8_000,
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ receiver, content }: { receiver: string; content: string }) =>
      api.post<ApiMessage>("/messages", { receiver, content }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["messages", vars.receiver] });
      qc.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

// ── Portfolio ────────────────────────────────────────────────────────────────
export function useMyPortfolio() {
  return useQuery({
    queryKey: ["portfolio", "mine"],
    queryFn: () => api.get<ApiPortfolio[]>("/portfolio"),
  });
}

export function useUserPortfolio(userId: string) {
  return useQuery({
    queryKey: ["portfolio", "user", userId],
    queryFn: () => api.get<ApiPortfolio[]>(`/portfolio/user/${userId}`),
    enabled: !!userId,
  });
}

// ── Saved freelancers ─────────────────────────────────────────────────────────
export function useSaved() {
  return useQuery({
    queryKey: ["saved"],
    queryFn: () => api.get<ApiFreelancer[]>("/saved"),
  });
}

export function useSaveFreelancer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (freelancerId: string) => api.post(`/saved/${freelancerId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved"] }),
  });
}

export function useUnsaveFreelancer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (freelancerId: string) => api.delete(`/saved/${freelancerId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved"] }),
  });
}

// ── Community ────────────────────────────────────────────────────────────────
export function useCommunityPosts() {
  return useQuery({
    queryKey: ["community"],
    queryFn: () => api.get<ApiCommunityPost[]>("/community"),
    staleTime: 30_000,
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { body: string; tags?: string[] }) =>
      api.post<ApiCommunityPost>("/community", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["community"] }),
  });
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => api.post(`/community/${postId}/like`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["community"] }),
  });
}

// ── Payments ─────────────────────────────────────────────────────────────────
export function usePayments() {
  return useQuery({
    queryKey: ["payments"],
    queryFn: () => api.get<ApiTransaction[]>("/payments"),
  });
}

export function useWithdraw() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amount: number) => api.post("/payments/withdraw", { amount }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["earnings"] });
    },
  });
}

// ── AI endpoints ──────────────────────────────────────────────────────────────
export function useAIMatch() {
  return useMutation({
    mutationFn: (data: { skills: string; budget?: string; description?: string }) =>
      api.post<{ matches: ApiFreelancer[] }>("/ai/match", data),
  });
}

export function useAIScope() {
  return useMutation({
    mutationFn: (data: { title: string; description: string; skills: string }) =>
      api.post("/ai/scope", data),
  });
}

export function useAIPortfolioReview() {
  return useMutation({
    mutationFn: () => api.post<{ suggestions: { tip: string; impact: string; severity: string }[] }>("/ai/portfolio-review"),
  });
}
