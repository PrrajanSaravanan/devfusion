import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MapPin, Star, ShieldCheck, Briefcase, MessageSquare } from "lucide-react";
import { useFreelancer, useUserPortfolio } from "@/hooks/useApi";
import { SiteNav } from "@/components/SiteNav";

export const Route = createFileRoute("/profile/$id")({
  head: () => ({ meta: [{ title: "Freelancer Profile — TalentStage" }] }),
  component: FreelancerProfile,
});

function FreelancerProfile() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const { data: freelancer, isLoading: loadingFreelancer } = useFreelancer(id);
  const { data: portfolio, isLoading: loadingPortfolio } = useUserPortfolio(id);

  const isLoading = loadingFreelancer || loadingPortfolio;

  const initials = (freelancer?.name ?? "?")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-background">
      <SiteNav />
      <main className="mx-auto max-w-4xl px-6 pb-24 pt-28">
        {isLoading ? (
          <div className="flex items-center justify-center py-32">
            <div className="h-8 w-8 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
          </div>
        ) : !freelancer ? (
          <div className="rounded-2xl border border-border bg-white p-12 text-center">
            <div className="text-sm font-medium text-muted-foreground">Freelancer not found.</div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Profile header card */}
            <div className="rounded-2xl border border-border bg-white p-6">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-primary flex items-center justify-center text-2xl font-bold text-white">
                    {initials}
                  </div>
                  {freelancer.isVerified && (
                    <div className="absolute -bottom-1 -right-1 rounded-full bg-background p-0.5">
                      <ShieldCheck className="h-4 w-4 text-primary" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <h1 className="text-xl font-bold font-display">{freelancer.name}</h1>
                      {freelancer.title && (
                        <p className="text-sm text-muted-foreground mt-0.5">{freelancer.title}</p>
                      )}
                      {freelancer.location && (
                        <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3" />
                          {freelancer.location}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                      <div className="text-2xl font-bold text-foreground">
                        ${freelancer.hourlyRate}
                        <span className="text-sm font-normal text-muted-foreground">/hr</span>
                      </div>
                      {freelancer.available ? (
                        <div className="flex items-center gap-1.5 rounded-full bg-neon-green/15 border border-neon-green/30 px-2.5 py-0.5 text-[11px] font-semibold text-neon-green">
                          <span className="h-1.5 w-1.5 rounded-full bg-neon-green animate-pulse" />
                          Available now
                        </div>
                      ) : (
                        <div className="rounded-full bg-gray-50 border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                          Unavailable
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mt-3 flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${i < Math.floor(freelancer.rating) ? "text-amber-400 fill-amber-400" : "text-muted-foreground"}`}
                        />
                      ))}
                      <span className="text-sm font-semibold ml-1">{freelancer.rating}</span>
                      <span className="text-xs text-muted-foreground">({freelancer.reviews} reviews)</span>
                    </div>
                    {freelancer.completedProjects !== undefined && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Briefcase className="h-3.5 w-3.5" />
                        {freelancer.completedProjects} projects completed
                      </div>
                    )}
                  </div>

                  {/* Skills */}
                  {freelancer.topSkills && freelancer.topSkills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {freelancer.topSkills.map((skill: string) => (
                        <span key={skill} className="skill-tag">{skill}</span>
                      ))}
                    </div>
                  )}

                  {/* Message button */}
                  <div className="mt-4">
                    <button
                      onClick={() => navigate({ to: "/dashboard/messages", search: { to: id } })}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Message
                    </button>
                  </div>
                </div>
              </div>

              {/* Bio */}
              {freelancer.bio && (
                <div className="mt-5 border-t border-border pt-5">
                  <h2 className="text-sm font-semibold mb-2">About</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{freelancer.bio}</p>
                </div>
              )}
            </div>

            {/* Portfolio */}
            {portfolio && portfolio.length > 0 && (
              <div className="rounded-2xl border border-border bg-white p-6">
                <h2 className="text-base font-semibold font-display mb-4">Portfolio</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {portfolio.map((item) => (
                    <div key={item._id} className="rounded-xl border border-border overflow-hidden group hover:border-primary/30 transition">
                      {item.image && (
                        <div className="h-40 bg-gradient-to-br from-purple-100 to-violet-50 overflow-hidden">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <h3 className="text-sm font-semibold">{item.title}</h3>
                        {item.description && (
                          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                        )}
                        {item.tech && item.tech.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {item.tech.map((t: string) => (
                              <span key={t} className="skill-tag text-[10px]">{t}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loadingPortfolio && (!portfolio || portfolio.length === 0) && (
              <div className="rounded-2xl border border-border bg-white p-8 text-center">
                <p className="text-sm text-muted-foreground">No portfolio items yet.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
