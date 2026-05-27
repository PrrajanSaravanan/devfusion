import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  LayoutDashboard, FolderOpen, Search, FileText, FileSignature,
  Wallet, MessageSquare, Users, Settings, PlusCircle, BookmarkCheck,
  ListChecks, CreditCard, ChevronLeft, ChevronRight, LogOut,
  Sparkles,
} from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/store/auth";
import { setPreferredDashboard } from "@/lib/dashboard-variant";

const freelancerItems = [
  { to: "/dashboard",           label: "Dashboard",        icon: LayoutDashboard },
  { to: "/dashboard/portfolio", label: "Portfolio",         icon: FolderOpen },
  { to: "/marketplace",         label: "Browse Projects",   icon: Search },
  { to: "/dashboard/proposals", label: "Proposals",         icon: FileText },
  { to: "/dashboard/contracts", label: "Contracts",         icon: FileSignature },
  { to: "/dashboard/earnings",  label: "Earnings",          icon: Wallet },
  { to: "/dashboard/messages",  label: "Messages",          icon: MessageSquare, badge: 3 },
  { to: "/community",           label: "Community",         icon: Users },
  { to: "/dashboard/skills",    label: "Skill Verify",      icon: Sparkles },
  { to: "/dashboard/settings",  label: "Settings",          icon: Settings },
];

const clientItems = [
  { to: "/client",           label: "Dashboard",         icon: LayoutDashboard },
  { to: "/client/post",      label: "Post Project",      icon: PlusCircle },
  { to: "/client/proposals", label: "Proposals",         icon: FileText },
  { to: "/client/hired",     label: "Hired",             icon: Users },
  { to: "/client/projects",  label: "Active Projects",   icon: ListChecks },
  { to: "/client/payments",  label: "Payments",          icon: CreditCard },
  { to: "/client/saved",     label: "Saved",             icon: BookmarkCheck },
  { to: "/dashboard/messages", label: "Messages",        icon: MessageSquare, badge: 2 },
  { to: "/dashboard/settings", label: "Settings",        icon: Settings },
];

export function AppSidebar({ variant }: { variant: "freelancer" | "client" }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items = variant === "freelancer" ? freelancerItems : clientItems;
  const { role, user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/login" });
  };

  const initials = user?.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "AK";

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 252 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex overflow-hidden"
    >
      {/* Header */}
      <div className={`flex items-center gap-3 px-4 py-4 ${collapsed ? "justify-center px-3" : ""}`}>
        {!collapsed && <Logo />}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className={`rounded-lg p-1.5 text-muted-foreground hover:bg-white hover:text-foreground transition ${!collapsed ? "ml-auto" : ""}`}
        >
          {collapsed
            ? <ChevronRight className="h-4 w-4" />
            : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Role switcher */}
      {!collapsed && role === "both" && (
        <div className="px-3 mb-2">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-sidebar-border bg-white p-1 text-xs">
            <Link
              to="/dashboard"
              onClick={() => setPreferredDashboard("freelancer")}
              className={`rounded-lg px-2 py-1.5 text-center font-medium transition ${
                variant === "freelancer"
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Freelancer
            </Link>
            <Link
              to="/client"
              onClick={() => setPreferredDashboard("client")}
              className={`rounded-lg px-2 py-1.5 text-center font-medium transition ${
                variant === "client"
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Client
            </Link>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
        {items.map((item) => {
          const active = path === item.to || (item.to !== "/dashboard" && item.to !== "/client" && path.startsWith(item.to));
          return (
            <Link key={item.to} to={item.to}>
              <motion.div
                whileHover={{ x: collapsed ? 0 : 2 }}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                  active
                    ? "bg-primary/8 text-primary font-semibold"
                    : "text-gray-600 hover:bg-gray-100 hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <item.icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : "text-gray-400 group-hover:text-gray-600"}`} />
                {!collapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {!collapsed && (item as any).badge && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                    {(item as any).badge}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade banner (freelancer only) */}
      {!collapsed && variant === "freelancer" && (
        <div className="mx-3 mb-3 rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-white p-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary">Go Pro</span>
          </div>
          <p className="text-[11px] text-gray-500 mb-2 leading-relaxed">Unlock unlimited proposals & AI scoring.</p>
          <Link to="/dashboard/settings">
            <button className="w-full rounded-lg bg-primary py-1.5 text-[11px] font-semibold text-white hover:bg-primary/90 transition">
              Upgrade — $29/mo
            </button>
          </Link>
        </div>
      )}

      {/* User card */}
      <div className="border-t border-sidebar-border px-3 py-3">
        <div
          className={`flex items-center gap-3 rounded-xl p-2 hover:bg-gray-100 transition cursor-pointer ${collapsed ? "justify-center" : ""}`}
        >
          <div className="relative h-8 w-8 shrink-0 rounded-xl bg-gradient-primary flex items-center justify-center text-xs font-bold text-white">
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success border-2 border-sidebar" />
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{user?.name ?? "Alex Kim"}</div>
                <div className="text-xs text-muted-foreground truncate">
                  {variant === "freelancer" ? user?.title || "Freelancer" : "Client"}
                </div>
              </div>
              <button onClick={handleLogout} className="text-gray-400 hover:text-foreground transition shrink-0">
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
