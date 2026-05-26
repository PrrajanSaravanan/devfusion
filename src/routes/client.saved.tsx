import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/DashboardShell";
import { FreelancerCard } from "@/components/FreelancerCard";
import { freelancers as mockFreelancers } from "@/data/mock";
import { useSaved } from "@/hooks/useApi";

function SavedFreelancers() {
  const { data: saved } = useSaved();
  const freelancers = saved ?? mockFreelancers.slice(2);

  return (
    <DashboardShell variant="client" title="Saved freelancers" subtitle="Shortlists for upcoming projects.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {freelancers.map((f, i) => (
          <FreelancerCard key={(f as any)._id ?? (f as any).id} f={f as any} index={i} />
        ))}
      </div>
    </DashboardShell>
  );
}

export const Route = createFileRoute("/client/saved")({
  head: () => ({ meta: [{ title: "Saved freelancers — TalentStage" }] }),
  component: SavedFreelancers,
});
