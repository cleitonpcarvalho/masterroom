"use client";

import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface FormModalProps {
  open:      boolean;
  onClose:   () => void;
  title:     string;
  size?:     "sm" | "md" | "lg" | "xl";
  children:  React.ReactNode;
}

const sizes = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-3xl",
};

export function FormModal({ open, onClose, title, size = "md", children }: FormModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 overflow-y-auto">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 w-full rounded-2xl bg-surface-raised border border-border-default shadow-surface-lg animate-fade-in mb-8",
          sizes[size]
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <h3 className="text-base font-semibold text-content-primary">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
