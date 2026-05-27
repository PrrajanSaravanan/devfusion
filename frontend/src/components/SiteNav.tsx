import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Bell, Menu, X, ChevronDown, Sparkles, ArrowRight, LogOut, LayoutDashboard, User } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/auth";
import { getHomeDashboardPath } from "@/lib/dashboard-variant";

const NAV_LINKS = [
  { label: "Marketplace", to: "/marketplace" },
  { label: "Community", to: "/community" },
  {
    label: "Product",
    children: [
      { label: "Skill Verification",  to: "/ai", desc: "AI-proctored skill tests that earn verified badges" },
      { label: "Proposal Scoring",    to: "/ai", desc: "AI scores each proposal on clarity, relevance & value" },
      { label: "Portfolio Review",    to: "/ai", desc: "AI analyses your portfolio and suggests improvements" },
      { label: "Project Scoping",     to: "/ai", desc: "Describe your idea — AI generates scope & budget" },
    ],
  },
];

export function SiteNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdown, setDropdown]   = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  const initials = user?.name
    ? user.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "U";

  const dashboardPath = getHomeDashboardPath(user?.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [path]);

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-b border-border shadow-sm"
            : "bg-white/70 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3.5">
          {/* Logo */}
          <Logo />

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-0.5 lg:flex" onMouseLeave={() => setDropdown(null)}>
            {NAV_LINKS.map((link) =>
              link.children ? (
                <div key={link.label} className="relative">
                  <button
                    onMouseEnter={() => setDropdown(link.label)}
                    className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                      dropdown === link.label
                        ? "text-primary bg-purple-50"
                        : "text-gray-600 hover:text-foreground hover:bg-gray-100"
                    }`}
                  >
                    {link.label}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${dropdown === link.label ? "rotate-180 text-primary" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {dropdown === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full mt-2 w-68 rounded-2xl border border-border bg-white p-2 shadow-lifted"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            to={child.to}
                            className="group flex gap-3 rounded-xl p-3 transition hover:bg-purple-50"
                          >
                            <div className="flex-1">
                              <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                                {child.label}
                              </div>
                              <div className="text-xs text-muted-foreground mt-0.5">{child.desc}</div>
                            </div>
                            <ArrowRight className="h-4 w-4 shrink-0 self-center opacity-0 text-primary transition-all group-hover:opacity-100" />
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    path === link.to
                      ? "text-primary bg-purple-50"
                      : "text-gray-600 hover:text-foreground hover:bg-gray-100"
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3 w-3" />
              AI-Powered
            </div>

            {user ? (
              <div className="relative hidden sm:block" onMouseLeave={() => setUserMenuOpen(false)}>
                <button
                  onMouseEnter={() => setUserMenuOpen(true)}
                  onClick={() => setUserMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-lg border border-border bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  <div className="h-6 w-6 rounded-full bg-gradient-primary flex items-center justify-center text-[10px] font-bold text-white">
                    {initials}
                  </div>
                  <span>{user.name.split(" ")[0]}</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-gray-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-border bg-white p-2 shadow-lifted z-50"
                    >
                      <Link
                        to={dashboardPath}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-primary transition"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      <Link
                        to="/profile/$id"
                        params={{ id: user.id }}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-gray-700 hover:bg-purple-50 hover:text-primary transition"
                      >
                        <User className="h-4 w-4" />
                        Profile
                      </Link>
                      <hr className="my-1 border-border" />
                      <button
                        onClick={() => logout()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link to="/login" className="hidden sm:block">
                  <Button variant="ghost" size="sm" className="text-gray-600 hover:text-foreground font-medium">
                    Log in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="bg-gradient-primary text-white shadow-glow hover:opacity-90 hidden sm:inline-flex font-semibold">
                    Get started
                  </Button>
                </Link>
              </>
            )}

            <button
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-foreground lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-72 bg-white border-l border-border shadow-xl flex flex-col p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <Logo />
                <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-0.5">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    to={(link as any).to ?? "/"}
                    className="flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-foreground transition"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="space-y-2 pt-4 border-t border-border">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 px-1 pb-1">
                      <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center text-xs font-bold text-white">
                        {initials}
                      </div>
                      <div>
                        <div className="text-sm font-semibold">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                      </div>
                    </div>
                    <Link to={dashboardPath} className="block">
                      <Button variant="outline" className="w-full border-border justify-start gap-2">
                        <LayoutDashboard className="h-4 w-4" /> Dashboard
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => logout()}
                    >
                      <LogOut className="h-4 w-4" /> Log out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block">
                      <Button variant="outline" className="w-full border-border">Log in</Button>
                    </Link>
                    <Link to="/register" className="block">
                      <Button className="w-full bg-gradient-primary text-white font-semibold">Get started</Button>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
