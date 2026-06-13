"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";
import { Home, BookOpen, Layers, User, HelpCircle, LogOut, Smartphone } from "lucide-react";
import { NavItem } from "./NavItem";
import { Avatar } from "@/components/ui/Avatar";
import { translations, type Idioma } from "@/lib/i18n/translations";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

interface StudentSidebarProps {
  user:    { name?: string | null; email?: string | null; image?: string | null };
  onClose?: () => void;
  idioma:  Idioma;
}

export function StudentSidebar({ user, onClose, idioma }: StudentSidebarProps) {
  const tx = translations[idioma];

  const NAV_ITEMS = [
    { href: "/student/dashboard", label: tx.dashboard,   icon: Home,        exact: true },
    { href: "/student/cursos",    label: tx.meusCursos,  icon: BookOpen },
    { href: "/student/apps",      label: tx.meusApps,    icon: Smartphone },
    { href: "/student/campos",    label: tx.meusCampos,  icon: Layers },
    { href: "/student/perfil",    label: tx.perfil,      icon: User },
    { href: "/student/suporte",   label: tx.suporte,     icon: HelpCircle },
  ];

  return (
    <aside className="flex flex-col h-full w-64 bg-surface-raised border-r border-border-subtle">
      {/* Logo */}
      <div className="flex items-center h-16 px-5 border-b border-border-subtle shrink-0">
        <Image
          src={LOGO_URL}
          alt="Master Room Members"
          width={160}
          height={40}
          className="object-contain"
          unoptimized
          priority
        />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.href} {...item} onClick={onClose} />
        ))}
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-border-subtle shrink-0">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface-hover transition-colors">
          <Avatar src={user.image} name={user.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-content-primary truncate">
              {user.name ?? (idioma === "ES" ? "Estudiante" : "Aluno")}
            </p>
            <p className="text-[10px] text-content-muted truncate">
              {user.email}
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="p-1.5 rounded-md text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
            title={tx.sair}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
