"use client";

import Image from "next/image";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  FolderOpen,
  Play,
  Users,
  MessageSquare,
  Plug,
  CreditCard,
  Mail,
  Settings,
  LogOut,
  Smartphone,
} from "lucide-react";
import { NavItem } from "./NavItem";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

const NAV_MAIN = [
  { href: "/admin/dashboard",    label: "Dashboard",    icon: LayoutDashboard, exact: true },
  { href: "/admin/campos",       label: "Campos",       icon: Layers },
  { href: "/admin/cursos",       label: "Cursos",       icon: BookOpen },
  { href: "/admin/modulos",      label: "Módulos",      icon: FolderOpen },
  { href: "/admin/aulas",        label: "Aulas",        icon: Play },
  { href: "/admin/aplicativos",  label: "Aplicativos",  icon: Smartphone },
  { href: "/admin/alunos",       label: "Alunos",       icon: Users },
  { href: "/admin/comentarios",  label: "Comentários",  icon: MessageSquare },
];

const NAV_SYSTEM = [
  { href: "/admin/integracoes",      label: "Integrações",     icon: Plug },
  { href: "/admin/stripe",           label: "Stripe",          icon: CreditCard },
  { href: "/admin/resend",           label: "Resend",          icon: Mail },
  { href: "/admin/postmark",         label: "Postmark",        icon: Mail },
  { href: "/admin/email-marketing",  label: "Email Marketing", icon: Mail },
  { href: "/admin/configuracoes",    label: "Configurações",   icon: Settings },
];

interface AdminSidebarProps {
  user:     { name?: string | null; email?: string | null };
  onClose?: () => void;
}

export function AdminSidebar({ user, onClose }: AdminSidebarProps) {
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
        <div className="space-y-0.5">
          {NAV_MAIN.map((item) => (
            <NavItem key={item.href} {...item} onClick={onClose} />
          ))}
        </div>

        <div className="my-4 border-t border-border-subtle" />

        <p className="text-label px-3 mb-2">Sistema</p>
        <div className="space-y-0.5">
          {NAV_SYSTEM.map((item) => (
            <NavItem key={item.href} {...item} onClick={onClose} />
          ))}
        </div>
      </nav>

      {/* User footer */}
      <div className="p-3 border-t border-border-subtle shrink-0">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface-hover transition-colors">
          <Avatar name={user.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-content-primary truncate">
              {user.name ?? "Admin"}
            </p>
            <Badge variant="primary" size="sm">Admin</Badge>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="p-1.5 rounded-md text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
            title="Sair"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
