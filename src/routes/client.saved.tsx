import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { FreelancerCard } from "@/components/FreelancerCard";
import { useSaved } from "@/hooks/useApi";
import { Heart, Loader2 } from "lucide-react";

function SavedFreelancers() {
  const { data: saved, isLoading } = useSaved();
  const freelancers = saved ?? [];

  return (
    <DashboardShell variant="client" title="Saved Freelancers" subtitle="Shortlists for upcoming projects.">
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}

      {!isLoading && freelancers.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-white p-16 text-center">
          <Heart className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <h3 className="font-semibold mb-1">No saved freelancers yet</h3>
          <p className="text-sm text-muted-foreground mb-4">Browse talent and save freelancers you'd like to hire.</p>
          <Link to="/marketplace">
            <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition">
              Browse Talent
            </button>
          </Link>
        </div>
      )}

      {!isLoading && freelancers.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {freelancers.map((f, i) => (
            <FreelancerCard key={(f as any)._id ?? (f as any).id} f={f as any} index={i} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export const Route = createFileRoute("/client/saved")({
  head: () => ({ meta: [{ title: "Saved Freelancers — TalentStage" }] }),
  component: SavedFreelancers,
});
