"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { marcarAulaCompleta } from "@/actions/student/progresso.actions";

interface MarkCompleteButtonProps {
  aulaId:    string;
  completed: boolean;
}

export function MarkCompleteButton({ aulaId, completed: initial }: MarkCompleteButtonProps) {
  const [completed, setCompleted]   = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [flash, setFlash]            = useState(false);

  function handle() {
    startTransition(async () => {
      const result = await marcarAulaCompleta(aulaId);
      if (result.success) {
        setCompleted(result.data.completed);
        if (result.data.completed) {
          setFlash(true);
          setTimeout(() => setFlash(false), 1500);
        }
      }
    });
  }

  return (
    <button
      onClick={handle}
      disabled={isPending}
      className={cn(
        "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
        "border disabled:opacity-60 disabled:cursor-not-allowed",
        completed
          ? "bg-success/10 border-success/30 text-success hover:bg-success/20"
          : "bg-surface-elevated border-border-default text-content-secondary hover:bg-surface-hover hover:text-content-primary hover:border-primary/40",
        flash && "scale-95"
      )}
    >
      {isPending ? (
        <Loader2 size={16} className="animate-spin" />
      ) : completed ? (
        <CheckCircle2 size={16} />
      ) : (
        <Circle size={16} />
      )}
      {completed ? "Aula concluída" : "Marcar como concluída"}
    </button>
  );
}
