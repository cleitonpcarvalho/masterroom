"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, Circle, ChevronDown, ChevronRight, PlayCircle, Lock,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatDuration } from "@/lib/utils/video";

type Lesson = {
  id:              string;
  title:           string;
  duration:        number | null;
  completed:       boolean;
  isCurrent:       boolean;
  moduleId:        string;
  moduleTitle:     string;
  moduleSortOrder: number;
  isLocked?:       boolean;
  releaseDate?:    Date | null;
};

interface LessonSidebarProps {
  courseTitle:    string;
  totalLessons:   number;
  completedCount: number;
  lessons:        Lesson[];
  courseId:       string;
}

export function LessonSidebar({
  courseTitle,
  totalLessons,
  completedCount,
  lessons,
  courseId,
}: LessonSidebarProps) {
  const modules = lessons.reduce<
    Record<string, { title: string; sortOrder: number; lessons: Lesson[] }>
  >((acc, l) => {
    if (!acc[l.moduleId]) {
      acc[l.moduleId] = { title: l.moduleTitle, sortOrder: l.moduleSortOrder, lessons: [] };
    }
    acc[l.moduleId].lessons.push(l);
    return acc;
  }, {});

  const sortedModules = Object.entries(modules).sort(
    ([, a], [, b]) => a.sortOrder - b.sortOrder
  );

  const [openModules, setOpenModules] = useState<Record<string, boolean>>(
    () => sortedModules.reduce<Record<string, boolean>>((acc, [id, mod]) => {
      acc[id] = mod.lessons.some((l) => l.isCurrent) || mod.sortOrder === 0;
      return acc;
    }, {})
  );

  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  function toggleModule(id: string) {
    setOpenModules((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function formatReleaseDate(date: Date): string {
    return new Date(date).toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border-subtle">
        <Link
          href={`/student/cursos/${courseId}`}
          className="text-xs font-medium text-primary hover:text-primary/80 transition-colors block mb-2"
        >
          ← Voltar ao curso
        </Link>
        <p className="text-sm font-semibold text-content-primary line-clamp-2 leading-snug">
          {courseTitle}
        </p>
        <div className="mt-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-content-muted">
            <span>{completedCount} / {totalLessons} aulas</span>
            <span className="font-medium text-primary">{pct}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-surface-overlay overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-primary transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Module list */}
      <div className="flex-1 overflow-y-auto">
        {sortedModules.map(([moduleId, mod]) => {
          const isOpen       = openModules[moduleId] ?? false;
          const modCompleted = mod.lessons.filter((l) => l.completed).length;

          return (
            <div key={moduleId} className="border-b border-border-subtle last:border-0">
              <button
                onClick={() => toggleModule(moduleId)}
                className="w-full flex items-center gap-2 px-4 py-3 hover:bg-surface-hover transition-colors text-left"
              >
                {isOpen ? (
                  <ChevronDown size={14} className="text-content-muted shrink-0" />
                ) : (
                  <ChevronRight size={14} className="text-content-muted shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-content-primary truncate">{mod.title}</p>
                  <p className="text-[10px] text-content-muted mt-0.5">
                    {modCompleted}/{mod.lessons.length} aulas
                  </p>
                </div>
              </button>

              {isOpen && (
                <div className="pb-1">
                  {mod.lessons.map((lesson) => {
                    if (lesson.isLocked) {
                      // Aula bloqueada pelo drip — não é clicável
                      return (
                        <div
                          key={lesson.id}
                          className="flex items-start gap-3 px-4 py-2.5 opacity-50 cursor-not-allowed"
                        >
                          <Lock size={15} className="text-content-muted mt-0.5 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs leading-snug text-content-muted">{lesson.title}</p>
                            {lesson.releaseDate && (
                              <p className="text-[10px] text-content-muted mt-0.5">
                                🔓 Disponível em {formatReleaseDate(lesson.releaseDate)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <Link
                        key={lesson.id}
                        href={`/student/aula/${lesson.id}`}
                        className={cn(
                          "flex items-start gap-3 px-4 py-2.5 transition-all text-left group",
                          lesson.isCurrent
                            ? "bg-primary/10 border-r-2 border-primary"
                            : "hover:bg-surface-hover"
                        )}
                      >
                        <div className="mt-0.5 shrink-0">
                          {lesson.completed ? (
                            <CheckCircle2 size={16} className="text-success" />
                          ) : lesson.isCurrent ? (
                            <PlayCircle size={16} className="text-primary" />
                          ) : (
                            <Circle size={16} className="text-content-muted" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            "text-xs leading-snug",
                            lesson.isCurrent
                              ? "font-medium text-content-primary"
                              : "text-content-secondary group-hover:text-content-primary transition-colors"
                          )}>
                            {lesson.title}
                          </p>
                          {lesson.duration && (
                            <p className="text-[10px] text-content-muted mt-0.5">
                              {formatDuration(lesson.duration)}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
