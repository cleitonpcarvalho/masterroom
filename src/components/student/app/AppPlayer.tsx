"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { signOut } from "next-auth/react";
import { Home, Rss, Users, User, Sun, Moon, LogOut, ChevronLeft } from "lucide-react";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils/cn";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

interface AppPlayerProps {
  appId:    string;
  user:     { id: string; name?: string | null; email?: string | null; image?: string | null };
  children: React.ReactNode;
}

export function AppPlayer({ appId, user, children }: AppPlayerProps) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const base = `/student/app/${appId}`;

  const NAV = [
    { href: base,                       label: "Início",        icon: Home,  exact: true },
    { href: `${base}/atualizacoes`,     label: "Atualizações",  icon: Rss },
    { href: `${base}/comunidade`,       label: "Comunidade",    icon: Users },
    { href: `${base}/perfil`,           label: "Perfil",        icon: User },
  ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  return (
    // Cobre toda a viewport — esconde o AppShell pai (header + sidebar)
    <div className="fixed inset-0 z-50 bg-surface-base flex items-start justify-center overflow-hidden">
      <div className="relative w-full max-w-[480px] h-full flex flex-col bg-surface-base border-x border-border-subtle shadow-surface-lg overflow-hidden">

        {/* ── Top Header ───────────────────────────────────────────── */}
        <header className="flex items-center justify-between h-14 px-4 bg-surface-raised border-b border-border-subtle shrink-0 sticky top-0 z-20">
          {/* Back to MRM */}
          <Link
            href="/student/apps"
            className="flex items-center gap-1 text-content-muted hover:text-content-primary transition-colors text-sm"
          >
            <ChevronLeft size={18} />
            <img src={LOGO_URL} alt="MRM" className="h-5 object-contain hidden sm:block" />
          </Link>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro"}
              className="p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Avatar menu */}
            <div ref={menuRef} className="relative">
              <button onClick={() => setMenuOpen((v) => !v)}>
                <Avatar src={user.image} name={user.name} size="sm" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-surface-elevated border border-border-default shadow-surface-lg z-50 overflow-hidden animate-fade-in">
                  <div className="px-4 py-3 border-b border-border-subtle">
                    <p className="text-sm font-medium text-content-primary truncate">
                      {user.name ?? "Aluno"}
                    </p>
                    <p className="text-xs text-content-muted truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => signOut({ callbackUrl: "/login" })}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-danger hover:bg-danger/10 transition-colors"
                    >
                      <LogOut size={14} /> Sair
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── Page content ─────────────────────────────────────────── */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>

        {/* ── Bottom Navigation ─────────────────────────────────────── */}
        <nav className="shrink-0 w-full bg-surface-raised border-t border-border-subtle">
          <div className="flex items-stretch h-16">
            {NAV.map((item) => {
              const active = isActive(item.href, item.exact);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center gap-1 transition-colors",
                    active
                      ? "text-primary"
                      : "text-content-muted hover:text-content-secondary"
                  )}
                >
                  <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
                  <span className="text-[10px] font-medium leading-none">{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
