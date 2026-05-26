import { Bell, Search, ChevronDown } from "lucide-react";
import { useAuth } from "@/store/auth";

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const user = useAuth((s) => s.user);
  const initials = user?.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "U";

  return (
    <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-white/90 px-5 py-3 backdrop-blur-sm sm:px-8">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-lg font-semibold tracking-tight font-display">{title}</h1>
        {subtitle && <p className="truncate text-xs text-muted-foreground leading-tight">{subtitle}</p>}
      </div>

      {/* Search */}
      <div className="relative hidden md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          placeholder="Search…"
          className="h-8 w-56 rounded-lg border border-border bg-gray-50 pl-8 pr-3 text-xs outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/15 placeholder:text-gray-400"
        />
      </div>

      {/* Notifications */}
      <button className="relative grid h-8 w-8 place-items-center rounded-lg border border-border bg-white text-gray-500 transition hover:bg-purple-50 hover:text-primary hover:border-purple-200">
        <Bell className="h-3.5 w-3.5" />
        <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
      </button>

      {/* User avatar */}
      <div className="flex items-center gap-2 rounded-lg border border-border bg-white px-2.5 py-1 cursor-pointer hover:bg-gray-50 transition">
        <div className="h-6 w-6 rounded-full bg-gradient-primary flex items-center justify-center text-[10px] font-bold text-white">
          {initials}
        </div>
        <span className="text-xs font-medium hidden sm:block">{user?.name?.split(" ")[0] ?? "User"}</span>
        <ChevronDown className="h-3 w-3 text-gray-400" />
      </div>
    </div>
  );
}
