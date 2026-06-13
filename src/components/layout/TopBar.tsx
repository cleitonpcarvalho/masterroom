"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Menu, Search, Bell, LogOut, User, Moon, Sun, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils/cn";
import { useTheme } from "@/lib/theme/ThemeProvider";

interface TopBarProps {
  user:          { name?: string | null; email?: string | null; image?: string | null; idioma?: "PT" | "ES" };
  onMenuToggle?: () => void;
  className?:    string;
}

export function TopBar({ user, onMenuToggle, className }: TopBarProps) {
  const isES = user.idioma === "ES";
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [menuOpen, setMenuOpen]       = useState(false);
  const [searchFocus, setFocus]       = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearch, setMobile]     = useState(false);
  const menuRef   = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);

  function goSearch(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    router.push(`/student/buscar?q=${encodeURIComponent(trimmed)}`);
    setMobile(false);
    setSearchQuery("");
  }

  // Auto-focus no input mobile quando abre
  useEffect(() => {
    if (mobileSearch) mobileRef.current?.focus();
  }, [mobileSearch]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header
      className={cn(
        "relative flex items-center justify-between h-16 px-4 lg:px-6",
        "bg-surface-base border-b border-border-subtle shrink-0",
        className
      )}
    >
      {/* Left — mobile burger */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Center — search desktop */}
      <div className="flex-1 max-w-md mx-4 hidden sm:block">
        <div
          className={cn(
            "flex items-center gap-2 h-9 px-3 rounded-lg bg-surface-interactive border transition-all duration-150",
            searchFocus ? "border-primary/50 ring-1 ring-primary/20" : "border-border-default"
          )}
        >
          <Search size={14} className="text-content-muted shrink-0" />
          <input
            type="text"
            placeholder={isES ? "Buscar…" : "Buscar cursos, aulas…"}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setFocus(true)}
            onBlur={() => setFocus(false)}
            onKeyDown={(e) => e.key === "Enter" && goSearch(searchQuery)}
            className="flex-1 bg-transparent text-sm text-content-primary placeholder:text-content-muted outline-none"
          />
          {searchQuery ? (
            <button onClick={() => setSearchQuery("")} className="text-content-muted hover:text-content-primary">
              <X size={13} />
            </button>
          ) : (
            <kbd className="hidden lg:inline-flex items-center gap-0.5 text-[10px] text-content-muted border border-border-default rounded px-1 py-0.5">
              Enter
            </kbd>
          )}
        </div>
      </div>

      {/* Right — actions + avatar */}
      <div className="flex items-center gap-2">
        {/* Mobile search — toggle input expansível */}
        <button
          onClick={() => setMobile((v) => !v)}
          className="sm:hidden p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
        >
          {mobileSearch ? <X size={18} /> : <Search size={18} />}
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? (isES ? "Cambiar a tema claro" : "Mudar para tema claro") : (isES ? "Cambiar a tema oscuro" : "Mudar para tema escuro")}
          className="p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Avatar menu */}
        <div ref={menuRef} className="relative">
          <Avatar
            src={user.image}
            name={user.name}
            size="sm"
            onClick={() => setMenuOpen((v) => !v)}
          />

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-xl bg-surface-elevated border border-border-default shadow-surface-lg z-50 overflow-hidden animate-fade-in">
              {/* User info */}
              <div className="px-4 py-3 border-b border-border-subtle">
                <p className="text-sm font-medium text-content-primary truncate">
                  {user.name ?? "Usuário"}
                </p>
                <p className="text-xs text-content-muted truncate mt-0.5">
                  {user.email}
                </p>
              </div>

              {/* Actions */}
              <div className="p-1">
                <button
                  onClick={() => { setMenuOpen(false); router.push("/student/perfil"); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-content-secondary hover:bg-surface-hover hover:text-content-primary transition-colors"
                >
                  <User size={14} />
                  {isES ? "Perfil" : "Perfil"}
                </button>
                <div className="my-1 border-t border-border-subtle" />
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-danger hover:bg-danger/10 transition-colors"
                >
                  <LogOut size={14} />
                  {isES ? "Salir" : "Sair"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* Mobile search bar — aparece abaixo do header */}
      {mobileSearch && (
        <div className="sm:hidden absolute top-16 left-0 right-0 z-40 bg-surface-base border-b border-border-subtle px-4 py-2 shadow-lg">
          <div className="flex items-center gap-2 h-10 px-3 rounded-lg bg-surface-interactive border border-primary/50 ring-1 ring-primary/20">
            <Search size={14} className="text-content-muted shrink-0" />
            <input
              ref={mobileRef}
              type="text"
              placeholder={isES ? "Buscar…" : "Buscar cursos, aulas…"}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") goSearch(searchQuery);
                if (e.key === "Escape") setMobile(false);
              }}
              className="flex-1 bg-transparent text-sm text-content-primary placeholder:text-content-muted outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="text-content-muted hover:text-content-primary">
                <X size={13} />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
