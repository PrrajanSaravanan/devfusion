import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";
import { useAuth } from "@/store/auth";
import { resolveDashboardVariant } from "@/lib/dashboard-variant";

export function DashboardShell({
  variant, title, subtitle, children,
}: { variant?: "freelancer" | "client"; title: string; subtitle?: string; children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const role = useAuth((s) => s.user?.role);

  const resolvedVariant = resolveDashboardVariant(path, role, variant);

  return (
    <div className="flex min-h-screen bg-[#f8f7fc] text-foreground">
      <AppSidebar variant={resolvedVariant} />
      <main className="relative min-w-0 flex-1 flex flex-col">
        <TopBar title={title} subtitle={subtitle} />
        <div className="flex-1 px-5 pb-16 sm:px-8 pt-2">
          {children}
        </div>
      </main>
    </div>
  );
}
