import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  CheckSquare,
  Database,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  Settings,
  Shield,
  TrendingUp,
  X,
} from "lucide-react";
import { useAuth } from "../../auth/AuthProvider";
import { cn, humanizeKey } from "../../lib/utils";

const NAV_ITEMS = [
  { name: "Overview", href: "/overview", icon: LayoutDashboard },
  { name: "Alerts", href: "/alerts", icon: AlertTriangle },
  { name: "Map", href: "/map", icon: Map },
  { name: "Signals", href: "/signals", icon: Activity },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Sources", href: "/sources", icon: Database },
  { name: "Validation", href: "/validation", icon: History },
  { name: "Impact", href: "/impact", icon: TrendingUp },
  { name: "Governance", href: "/governance", icon: Shield },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ open = false, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const nav = (
    <>
      <div className="flex h-14 items-center justify-between gap-3 border-b border-border px-4">
        <Link to="/overview" className="flex min-w-0 items-center gap-2.5" onClick={onClose}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-foreground font-display text-xs font-medium text-background">
            SH
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[15px] font-medium tracking-tight">SentinelHealth</h1>
            <p className="text-[11px] text-muted-foreground">Early warning</p>
          </div>
        </Link>
        {onClose ? (
          <button
            type="button"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        ) : null}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.href ||
            (item.href !== "/overview" && location.pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-lg px-3 text-[14px] transition-colors duration-150",
                isActive
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="min-w-0 truncate pe-1">
            <p className="truncate text-xs font-medium">{user?.display_name || user?.email || "Operator"}</p>
            <p className="truncate text-[11px] capitalize text-muted-foreground">
              {humanizeKey(user?.current_role) || "Analyst"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-2 text-[11px] text-muted-foreground">
          <span>Asia/Kolkata</span>
          <span className="font-mono">console</span>
        </div>
      </div>
    </>
  );

  return (
    <>
      <aside className="hidden h-screen w-64 shrink-0 select-none flex-col border-r border-border bg-card lg:flex">
        {nav}
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-foreground/30 transition-opacity duration-200 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex h-screen w-72 max-w-[85vw] select-none flex-col border-r border-border bg-card transition-transform duration-200 ease-unslop lg:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-hidden={!open}
      >
        {nav}
      </aside>
    </>
  );
};
