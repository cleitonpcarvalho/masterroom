"use client";

import { useState, useTransition } from "react";
import { BookOpen, Plus, Trash2, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { grantCourseAccess, revokeCourseAccess } from "@/actions/admin/aluno.actions";

type CourseAccess = {
  id: string;
  isActive: boolean;
  grantedAt: Date;
  course: { id: string; title: string; level: number; field: { name: string } };
};

type AvailableCourse = {
  id: string;
  title: string;
  level: number;
  field: { name: string };
};

interface CursosManagerProps {
  studentId:       string;
  courseAccess:    CourseAccess[];
  allCursos:       AvailableCourse[];
}

export function CursosManager({ studentId, courseAccess, allCursos }: CursosManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [showAdd, setShowAdd]         = useState(false);
  const [selectedId, setSelectedId]   = useState("");
  const [message, setMessage]         = useState<{ text: string; type: "success" | "error" } | null>(null);

  const grantedIds = new Set(courseAccess.filter((c) => c.isActive).map((c) => c.course.id));
  const available  = allCursos.filter((c) => !grantedIds.has(c.id));

  function notify(text: string, type: "success" | "error") {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  }

  function handleGrant() {
    if (!selectedId) return;
    startTransition(async () => {
      const result = await grantCourseAccess(studentId, selectedId);
      if (result.success) {
        notify(result.message ?? "Acesso concedido.", "success");
        setShowAdd(false);
        setSelectedId("");
      } else {
        notify(result.error, "error");
      }
    });
  }

  function handleRevoke(courseId: string) {
    startTransition(async () => {
      const result = await revokeCourseAccess(studentId, courseId);
      if (result.success) notify(result.message ?? "Acesso removido.", "success");
      else notify(result.error, "error");
    });
  }

  const active = courseAccess.filter((c) => c.isActive);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-primary" />
          <p className="text-label">Cursos com Acesso</p>
          <span className="text-xs text-content-muted">({active.length})</span>
        </div>
        {available.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<Plus size={13} />}
            onClick={() => setShowAdd((v) => !v)}
          >
            Adicionar
          </Button>
        )}
      </div>

      {/* Feedback */}
      {message && (
        <p className={`text-xs px-3 py-2 rounded-lg border ${
          message.type === "success"
            ? "bg-success/10 border-success/20 text-success"
            : "bg-danger/10 border-danger/20 text-danger"
        }`}>
          {message.text}
        </p>
      )}

      {/* Add course dropdown */}
      {showAdd && (
        <div className="flex gap-2 p-3 rounded-lg bg-surface-elevated border border-border-subtle">
          <div className="relative flex-1">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full appearance-none rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary px-3 py-2 pr-8 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30"
            >
              <option value="">Selecione um curso...</option>
              {available.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.field.name} · {c.title} (Nível {c.level})
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-content-muted pointer-events-none" />
          </div>
          <Button size="sm" onClick={handleGrant} loading={isPending} disabled={!selectedId}>
            Conceder
          </Button>
          <Button size="sm" variant="ghost" onClick={() => { setShowAdd(false); setSelectedId(""); }}>
            Cancelar
          </Button>
        </div>
      )}

      {/* Course list */}
      {active.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
          <BookOpen size={24} className="text-content-muted" />
          <p className="text-sm text-content-muted">Nenhum curso liberado ainda.</p>
          {available.length > 0 && (
            <button
              onClick={() => setShowAdd(true)}
              className="text-xs text-primary hover:underline mt-1"
            >
              Adicionar curso
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {active.map((ca) => (
            <div
              key={ca.id}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-surface-raised border border-border-subtle"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <BookOpen size={14} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-content-primary">{ca.course.title}</p>
                  <p className="text-xs text-content-muted">
                    {ca.course.field.name} · Nível {ca.course.level}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="success" size="sm">Ativo</Badge>
                <p className="text-[10px] text-content-muted hidden sm:block">
                  {new Date(ca.grantedAt).toLocaleDateString("pt-BR")}
                </p>
                <button
                  onClick={() => handleRevoke(ca.course.id)}
                  disabled={isPending}
                  className="p-1.5 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
                  title="Remover acesso"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
