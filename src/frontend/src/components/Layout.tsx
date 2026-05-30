import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart2,
  BookOpen,
  Briefcase,
  CheckSquare,
  Grid2X2,
  Home,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { WaveBackground } from "./WaveBackground";

interface LayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  ocid: string;
}

const navItems: NavItem[] = [
  { to: "/", label: "Home", icon: Home, ocid: "nav.home_link" },
  { to: "/stats", label: "Stats", icon: BarChart2, ocid: "nav.stats_link" },
  { to: "/todo", label: "To-Do", icon: CheckSquare, ocid: "nav.todo_link" },
  { to: "/diary", label: "Diary", icon: BookOpen, ocid: "nav.diary_link" },
];

const menuItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/stats", label: "Stats", icon: BarChart2 },
  { to: "/todo", label: "To-Do", icon: CheckSquare },
  { to: "/diary", label: "Diary", icon: BookOpen },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/project-planner", label: "Project Planner", icon: Briefcase },
];

export function Layout({ children }: LayoutProps) {
  const router = useRouterState();
  const pathname = router.location.pathname;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col relative">
      <WaveBackground />

      {/* Top-right dropdown menu */}
      <div
        ref={menuRef}
        className="fixed top-4 right-4 z-50"
        data-ocid="top_menu.popover"
      >
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          data-ocid="top_menu.open_modal_button"
          aria-label="Open navigation menu"
          className="w-10 h-10 rounded-full bg-card/90 backdrop-blur-md shadow-card border border-border flex items-center justify-center transition-smooth hover:bg-primary/10 hover:border-primary/30"
        >
          <Grid2X2 className="w-4 h-4 text-foreground" strokeWidth={2} />
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -8 }}
              transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
              className="absolute top-12 right-0 w-44 bg-card/95 backdrop-blur-md rounded-2xl shadow-elevated border border-border overflow-hidden"
            >
              {menuItems.map(({ to, label, icon: Icon }, idx) => {
                const isActive =
                  to === "/" ? pathname === "/" : pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMenuOpen(false)}
                    data-ocid={`top_menu.item.${idx + 1}`}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-smooth ${
                      isActive
                        ? "text-primary bg-primary/8"
                        : "text-foreground hover:bg-primary/6 hover:text-primary"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    {label}
                    {isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                    )}
                  </Link>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main content */}
      <main className="flex-1 pb-24 pt-4 px-4 max-w-lg mx-auto w-full">
        {children}
      </main>

      {/* Bottom navigation bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-card/90 backdrop-blur-md border-t border-border shadow-elevated"
        aria-label="Main navigation"
      >
        <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-2 relative">
          {navItems.map(({ to, label, icon: Icon, ocid }) => {
            const isActive =
              to === "/" ? pathname === "/" : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                data-ocid={ocid}
                className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-smooth group relative"
              >
                <Icon
                  className={`w-5 h-5 transition-smooth ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-primary"
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span
                  className={`text-[10px] font-semibold transition-smooth ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-primary"
                  }`}
                >
                  {label}
                </span>
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <Toaster
        position="top-center"
        toastOptions={{
          className: "rounded-2xl font-body shadow-card",
          duration: 4000,
        }}
      />
    </div>
  );
}
