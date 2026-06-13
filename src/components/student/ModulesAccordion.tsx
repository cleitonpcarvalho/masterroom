"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, CheckCircle2, Circle, Play, Lock, Clock } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatDuration } from "@/lib/utils/video";

type Lesson = {
  id:           string;
  title:        string;
  duration:     number | null;
  isFree:       boolean;
  completed:    boolean;
  completedAt:  Date | null;
  isDripLocked?: boolean;
};

type Module = {
  id:          string;
  title:       string;
  description: string | null;
  sortOrder:   number;
  lessons:     Lesson[];
};

interface ModulesAccordionProps {
  modules:    Module[];
  isUnlocked: boolean;
}

export function ModulesAccordion({ modules, isUnlocked }: ModulesAccordionProps) {
  const [open, setOpen] = useState<Record<string, boolean>>(
    () => ({ [modules[0]?.id ?? ""]: true })
  );

  function toggle(id: string) {
    setOpen((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (modules.length === 0) {
    return (
      <div className="rounded-xl border border-border-subtle bg-surface-raised p-8 text-center">
        <p className="text-sm text-content-muted">Nenhum módulo publicado ainda.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-raised overflow-hidden divide-y divide-border-subtle">
      {modules.map((mod, modIdx) => {
        const isOpen       = open[mod.id] ?? false;
        const completed    = mod.lessons.filter((l) => l.completed).length;
        const total        = mod.lessons.length;
        const modPct       = total > 0 ? Math.round((completed / total) * 100) : 0;

        return (
          <div key={mod.id}>
            {/* Module header */}
            <button
              onClick={() => toggle(mod.id)}
              className="w-full flex items-center gap-3 px-5 py-4 hover:bg-surface-hover transition-colors text-left"
            >
              <div className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors",
                modPct === 100
                  ? "bg-success/10 text-success"
                  : "bg-primary/10 text-primary"
              )}>
                {modPct === 100 ? <CheckCircle2 size={14} /> : modIdx + 1}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-content-primary truncate">{mod.title}</p>
                <p className="text-xs text-content-muted mt-0.5">
                  {completed}/{total} aulas{modPct > 0 && modPct < 100 ? ` · ${modPct}%` : ""}
                </p>
              </div>

              {/* Mini progress */}
              <div className="hidden sm:block w-20">
                <div className="h-1 w-full rounded-full bg-surface-overlay overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${modPct}%` }}
                  />
                </div>
              </div>

              {isOpen ? (
                <ChevronDown size={16} className="text-content-muted shrink-0" />
              ) : (
                <ChevronRight size={16} className="text-content-muted shrink-0" />
              )}
            </button>

            {/* Lessons */}
            {isOpen && (
              <div className="bg-surface-base/30">
                {mod.description && (
                  <p className="px-5 py-2 text-xs text-content-muted border-b border-border-subtle/50">
                    {mod.description}
                  </p>
                )}

                {mod.lessons.map((lesson, lessonIdx) => {
                  const canAccess  = isUnlocked || lesson.isFree;
                  const isDripLocked = lesson.isDripLocked ?? false;

                  const content = (
                    <div className="flex items-center gap-3 px-5 py-3 transition-all group hover:bg-surface-hover cursor-pointer">
                      {/* Status icon */}
                      <div className="shrink-0 w-5 flex items-center justify-center">
                        {!canAccess ? (
                          <Lock size={14} className="text-content-muted" />
                        ) : lesson.completed ? (
                          <CheckCircle2 size={16} className="text-success" />
                        ) : (
                          <Circle size={16} className="text-content-muted group-hover:text-primary transition-colors" />
                        )}
                      </div>

                      {/* Lesson number */}
                      <span className="text-xs text-content-muted shrink-0 w-5 text-center">
                        {lessonIdx + 1}
                      </span>

                      {/* Title */}
                      <p className={cn(
                        "flex-1 text-sm truncate transition-colors",
                        lesson.completed
                          ? "text-content-secondary line-through decoration-content-muted/40"
                          : canAccess
                          ? "text-content-secondary group-hover:text-content-primary"
                          : "text-content-muted"
                      )}>
                        {lesson.title}
                      </p>

                      {/* Badge Liberada / Em Breve */}
                      {canAccess && (
                        isDripLocked ? (
                          <span className="text-[10px] font-semibold text-warning bg-warning/10 px-2 py-0.5 rounded-full shrink-0 border border-warning/20">
                            Em Breve
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full shrink-0 border border-success/20">
                            Liberada
                          </span>
                        )
                      )}

                      {/* Free badge */}
                      {lesson.isFree && !isUnlocked && (
                        <span className="text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full shrink-0">
                          FREE
                        </span>
                      )}

                      {/* Duration */}
                      {lesson.duration && (
                        <span className="hidden sm:flex items-center gap-1 text-xs text-content-muted shrink-0">
                          <Clock size={11} /> {formatDuration(lesson.duration)}
                        </span>
                      )}

                      {canAccess && !isDripLocked && (
                        <Play size={13} className="text-content-muted group-hover:text-primary transition-colors shrink-0" />
                      )}
                    </div>
                  );

                  return (
                    <Link key={lesson.id} href={`/student/aula/${lesson.id}`}>
                      {content}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
