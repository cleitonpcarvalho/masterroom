"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type ToastType = "success" | "error";

interface ToastProps {
  message: string;
  type:    ToastType;
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl border shadow-surface-lg text-sm font-medium",
        "animate-fade-in min-w-[280px] max-w-sm",
        type === "success"
          ? "bg-success/10 border-success/30 text-green-300"
          : "bg-danger/10 border-danger/30 text-red-300"
      )}
    >
      {type === "success" ? (
        <CheckCircle size={16} className="text-success shrink-0" />
      ) : (
        <XCircle size={16} className="text-danger shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      <button onClick={onClose} className="p-0.5 rounded hover:opacity-70 transition-opacity">
        <X size={14} />
      </button>
    </div>
  );
}

// ── Toast Manager hook ────────────────────────────────────────────────────────

interface ToastItem {
  id:      string;
  message: string;
  type:    ToastType;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  function show(message: string, type: ToastType = "success") {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message, type }]);
  }

  function remove(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  return { toasts, show, remove };
}

// ── Toast Container ───────────────────────────────────────────────────────────

export function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => onRemove(t.id)} />
      ))}
    </div>
  );
}
