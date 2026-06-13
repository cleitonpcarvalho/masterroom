"use client";

import { useTransition } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface DeleteModalProps {
  open:       boolean;
  onClose:    () => void;
  onConfirm:  () => Promise<void>;
  title:      string;
  description: string;
  confirmLabel?: string;
}

export function DeleteModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Deletar",
}: DeleteModalProps) {
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      await onConfirm();
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-surface-raised border border-border-default shadow-surface-lg animate-fade-in">
        <div className="flex items-start justify-between p-6 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-danger/15 flex items-center justify-center">
              <AlertTriangle size={18} className="text-danger" />
            </div>
            <h3 className="text-base font-semibold text-content-primary">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm text-content-secondary">{description}</p>
        </div>

        <div className="flex justify-end gap-2 px-6 pb-6">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={isPending}
            onClick={handleConfirm}
            leftIcon={<Trash2 size={14} />}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
