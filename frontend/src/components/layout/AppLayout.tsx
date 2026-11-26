import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { ScreeningNotice } from "./ScreeningNotice";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "../ui/button";
import { useAuth } from "../../auth/AuthProvider";
import { humanizeKey } from "../../lib/utils";

export const AppLayout: React.FC = () => {
  const [navOpen, setNavOpen] = useState(false);
  const { user, dataMode } = useAuth();
  const sample = dataMode === "sample";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <ScreeningNotice sample={sample} />
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setNavOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </Button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium tracking-tight lg:hidden">SentinelHealth</p>
              <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                {/* Signature: live screening status dot */}
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${sample ? "bg-amber-500" : "bg-emerald-500"}`}
                  aria-hidden
                />
                <span>
                  {sample
                    ? "Sample console · offline screening fixtures"
                    : "Live console · ensemble screening online"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-end md:block">
              <p className="truncate text-xs font-medium">{user?.display_name}</p>
              <p className="truncate text-[11px] capitalize text-muted-foreground">
                {humanizeKey(user?.current_role)}
              </p>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
