"use client";

import { useState, useTransition } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface ConfirmTypeModalProps {
  open:         boolean;
  onClose:      () => void;
  onConfirm:    () => Promise<void>;
  title:        string;
  description:  string;
  confirmPhrase: string; // e.g. "DELETAR ALUNO"
}

export function ConfirmTypeModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmPhrase,
}: ConfirmTypeModalProps) {
  const [typed, setTyped]             = useState("");
  const [isPending, startTransition]  = useTransition();
  const [error, setError]             = useState<string | null>(null);

  const isMatch = typed === confirmPhrase;

  function handleConfirm() {
    if (!isMatch) return;
    setError(null);
    startTransition(async () => {
      await onConfirm();
      setTyped("");
      onClose();
    });
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-surface-raised border border-border-default shadow-surface-lg animate-fade-in">
        {/* Header */}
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

        {/* Body */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-content-secondary">{description}</p>

          <div className="space-y-2">
            <p className="text-xs text-content-muted">
              Digite{" "}
              <span className="font-mono font-semibold text-danger bg-danger/10 px-1.5 py-0.5 rounded">
                {confirmPhrase}
              </span>{" "}
              para confirmar:
            </p>
            <Input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={confirmPhrase}
              className="font-mono"
              autoFocus
              onKeyDown={(e) => { if (e.key === "Enter" && isMatch) handleConfirm(); }}
            />
          </div>

          {error && <p className="text-xs text-danger">{error}</p>}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 pb-6">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            size="sm"
            loading={isPending}
            disabled={!isMatch}
            onClick={handleConfirm}
          >
            Confirmar Exclusão
          </Button>
        </div>
      </div>
    </div>
  );
}
