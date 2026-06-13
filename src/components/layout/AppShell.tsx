"use client";

import { useState } from "react";
import { AdminSidebar } from "./sidebar/AdminSidebar";
import { StudentSidebar } from "./sidebar/StudentSidebar";
import { TopBar } from "./TopBar";
import { cn } from "@/lib/utils/cn";

interface AppShellUser {
  id:        string;
  name?:     string | null;
  email?:    string | null;
  image?:    string | null;
  role:      "ADMIN" | "STUDENT";
  adminRole?: string;
  idioma?:   "PT" | "ES";
}

interface AppShellProps {
  user:     AppShellUser;
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);
  const toggleSidebar = () => setSidebarOpen((v) => !v);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-base">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          aria-hidden
        />
      )}

      {/* Sidebar — fixed on mobile, static on desktop */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-30 flex transition-transform duration-300 ease-in-out",
          "lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {user.role === "ADMIN" ? (
          <AdminSidebar user={user} onClose={closeSidebar} />
        ) : (
          <StudentSidebar user={user} onClose={closeSidebar} idioma={user.idioma ?? "PT"} />
        )}
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopBar user={user} onMenuToggle={toggleSidebar} />

        <main className="flex-1 overflow-y-auto">
          <div className="page-container py-6 lg:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
