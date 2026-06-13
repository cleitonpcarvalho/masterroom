"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { LucideIcon } from "lucide-react";

interface NavItemProps {
  href:    string;
  label:   string;
  icon:    LucideIcon;
  onClick?: () => void;
  exact?:  boolean;
}

export function NavItem({ href, label, icon: Icon, onClick, exact = false }: NavItemProps) {
  const pathname = usePathname();
  const isActive = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "nav-item",
        isActive && "nav-item-active"
      )}
    >
      <Icon
        size={18}
        className={cn(
          "shrink-0 transition-colors",
          isActive ? "text-primary" : "text-content-muted group-hover:text-content-secondary"
        )}
      />
      <span>{label}</span>
    </Link>
  );
}
