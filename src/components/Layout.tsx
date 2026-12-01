// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { Logo } from "./Logo";
import { Home, PlaySquare, PlusSquare, Search, RefreshCw, User, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

export function Layout({ children, showTopBar = true, showBottomNav = true }: { children: React.ReactNode, showTopBar?: boolean, showBottomNav?: boolean }) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", path: "/home" },
    { icon: PlaySquare, label: "Videos", path: "/videos" },
    { icon: PlusSquare, label: "Post News", path: "/post-news" },
    { icon: Search, label: "Search", path: "/search" },
    { icon: RefreshCw, label: "Reload", path: "/reload" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-slate-100 flex justify-center">
      <div className="w-full max-w-[480px] bg-background relative shadow-2xl flex flex-col h-[100dvh] overflow-hidden">
        
        {showTopBar && (
          <header className="h-14 flex items-center justify-between px-4 bg-primary text-primary-foreground shrink-0 z-10 shadow-md">
            <div className="flex items-center gap-3">
              <Logo variant="white-bg" className="h-8 w-8" />
              <div className="flex flex-col">
                <h1 className="font-bold text-sm leading-tight tracking-tight">SSD &amp; RTI TV AP &amp; TG SMART NEWS</h1>
                <span className="text-[10px] text-primary-foreground/80 leading-none">AP & TG TRUSTED NEWS</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full border-2 border-primary"></span>
              </button>
              <Link href="/search" className="block">
                <Search className="h-5 w-5" />
              </Link>
            </div>
          </header>
        )}

        <main className="flex-1 overflow-y-auto overflow-x-hidden relative no-scrollbar">
          {children}
        </main>

        {showBottomNav && (
          <nav className="h-16 bg-card border-t shrink-0 flex items-center justify-around px-2 z-10 pb-safe">
            {navItems.map((item) => {
              const isActive = location === item.path;
              const Icon = item.icon;
              return (
                <Link key={item.path} href={item.path} className={cn("flex flex-col items-center justify-center w-full h-full gap-1", isActive ? "text-primary" : "text-muted-foreground")}>
                  <Icon className={cn("h-5 w-5 transition-transform", isActive && "scale-110")} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
