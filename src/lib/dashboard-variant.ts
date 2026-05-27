import type { Role } from "@/store/auth";

export type DashboardVariant = "freelancer" | "client";

const PREFERRED_KEY = "talentstage_dashboard_mode";

const FREELANCER_ONLY_PATHS = [
  "/dashboard/portfolio",
  "/dashboard/proposals",
  "/dashboard/earnings",
  "/dashboard/skills",
] as const;

export function isFreelancerOnlyDashboardPath(pathname: string): boolean {
  if (pathname === "/dashboard" || pathname === "/dashboard/") return true;
  return FREELANCER_ONLY_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export function getPreferredDashboard(): DashboardVariant {
  if (typeof window === "undefined") return "freelancer";
  const v = localStorage.getItem(PREFERRED_KEY);
  return v === "client" ? "client" : "freelancer";
}

export function setPreferredDashboard(mode: DashboardVariant): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PREFERRED_KEY, mode);
}

/** Default home after login / nav "Dashboard" link */
export function getHomeDashboardPath(role?: Role | null): string {
  if (role === "client") return "/client";
  if (role === "both") return getPreferredDashboard() === "client" ? "/client" : "/dashboard";
  return "/dashboard";
}

/** Sidebar + shell chrome for the current route */
export function resolveDashboardVariant(
  pathname: string,
  role?: Role | null,
  explicit?: DashboardVariant
): DashboardVariant {
  if (pathname.startsWith("/client")) return "client";

  // Clients always get client UI, even on shared /dashboard/* or /workspace/*
  if (role === "client") return "client";

  if (role === "both") {
    if (isFreelancerOnlyDashboardPath(pathname)) return "freelancer";
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/workspace")) {
      return getPreferredDashboard();
    }
  }

  if (explicit) return explicit;
  return "freelancer";
}
