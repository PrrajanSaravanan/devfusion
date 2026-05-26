import type { ReactNode } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { TopBar } from "@/components/TopBar";

export function DashboardShell({
  variant, title, subtitle, children,
}: { variant: "freelancer" | "client"; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#f8f7fc] text-foreground">
      <AppSidebar variant={variant} />
      <main className="relative min-w-0 flex-1 flex flex-col">
        <TopBar title={title} subtitle={subtitle} />
        <div className="flex-1 px-5 pb-16 sm:px-8 pt-2">
          {children}
        </div>
      </main>
    </div>
  );
}
