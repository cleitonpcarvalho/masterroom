"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
  UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical, Play, Pencil, Trash2, Plus,
  ChevronDown, ChevronRight, CheckCircle, FolderOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { reorderAulasMultiModulo, deleteAula, type AulaData } from "@/actions/admin/aula.actions";
import { deleteModulo, reorderModulos, type ModuloData } from "@/actions/admin/modulo.actions";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import { DeleteModal } from "@/components/admin/shared/DeleteModal";
import { ModuloModal } from "./ModuloModal";
import { AulaModal } from "./AulaModal";

// ── Types ────────────────────────────────────────────────────────────────────

type LessonFile = { id: string; name: string; fileUrl: string; fileType: string | null };
type Lesson = {
  id: string; moduleId: string; title: string; isPublished: boolean; isFree: boolean;
  videoUrl: string | null; thumbnailUrl: string | null; duration: number | null;
  description: string | null; releaseAfterDays: number;
  files: Array<LessonFile>; _count: { files: number };
};
type Module = {
  id: string; courseId: string; title: string; description: string | null;
  isPublished: boolean; sortOrder: number;
  lessons: Lesson[];
  _count: { lessons: number };
};

// ── Sortable Lesson Row ───────────────────────────────────────────────────────

function SortableLesson({
  lesson,
  onEdit,
  onDelete,
}: {
  lesson:   Lesson;
  onEdit:   (l: Lesson) => void;
  onDelete: (l: Lesson) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: lesson.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-2 px-3 py-2.5 rounded-lg bg-surface-elevated border border-border-subtle group",
        isDragging && "opacity-40 scale-[0.98]"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="p-1 text-content-muted hover:text-content-primary cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={14} />
      </button>

      <Play size={12} className="text-primary shrink-0" />

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-content-primary truncate">{lesson.title}</p>
        {lesson.duration && (
          <p className="text-[10px] text-content-muted">
            {Math.floor(lesson.duration / 60)}min
          </p>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {/* Badge drip — sempre visível */}
        {lesson.releaseAfterDays === 0 ? (
          <span className="text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full border border-success/20 shrink-0">
            Liberada
          </span>
        ) : (
          <span className="text-[10px] font-semibold text-warning bg-warning/10 px-2 py-0.5 rounded-full border border-warning/20 shrink-0">
            {lesson.releaseAfterDays} dia{lesson.releaseAfterDays !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {lesson.isFree && <Badge variant="success" size="sm">Free</Badge>}
        {lesson.isPublished ? (
          <CheckCircle size={11} className="text-success" />
        ) : (
          <span className="text-[10px] text-content-muted">Rascunho</span>
        )}
        <button
          onClick={() => onEdit(lesson)}
          className="p-1 rounded text-content-muted hover:text-primary transition-colors"
        >
          <Pencil size={12} />
        </button>
        <button
          onClick={() => onDelete(lesson)}
          className="p-1 rounded text-content-muted hover:text-danger transition-colors"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}

// ── Sortable Module Section ───────────────────────────────────────────────────

function SortableModuleSection({
  module,
  collapsed,
  onToggle,
  onEditModule,
  onDeleteModule,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
}: {
  module:         Module;
  collapsed:      boolean;
  onToggle:       () => void;
  onEditModule:   (m: Module) => void;
  onDeleteModule: (m: Module) => void;
  onAddLesson:    (moduleId: string) => void;
  onEditLesson:   (l: Lesson) => void;
  onDeleteLesson: (l: Lesson) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: module.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-xl border border-border-default overflow-hidden",
        isDragging && "opacity-40 scale-[0.98]"
      )}
    >
      {/* Module header */}
      <div className="flex items-center gap-2 px-4 py-3 bg-surface-elevated">
        {/* Module drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="p-0.5 text-content-muted hover:text-content-primary cursor-grab active:cursor-grabbing shrink-0"
          title="Arrastar módulo"
        >
          <GripVertical size={14} />
        </button>

        <button onClick={onToggle} className="p-0.5 text-content-muted hover:text-content-primary">
          {collapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
        </button>
        <FolderOpen size={14} className="text-secondary shrink-0" />
        <span className="flex-1 text-sm font-semibold text-content-primary">{module.title}</span>
        <span className="text-xs text-content-muted">{module._count.lessons} aula(s)</span>
        {module.isPublished ? (
          <Badge variant="success" size="sm">Publicado</Badge>
        ) : (
          <Badge variant="neutral" size="sm">Rascunho</Badge>
        )}
        <div className="flex gap-1">
          <button
            onClick={() => onAddLesson(module.id)}
            className="p-1.5 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
            title="Nova aula"
          >
            <Plus size={13} />
          </button>
          <button
            onClick={() => onEditModule(module)}
            className="p-1.5 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
          >
            <Pencil size={13} />
          </button>
          <button
            onClick={() => onDeleteModule(module)}
            className="p-1.5 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* Lessons */}
      {!collapsed && (
        <div className="p-3 bg-surface-base space-y-1.5">
          <SortableContext
            items={module.lessons.map((l) => l.id)}
            strategy={verticalListSortingStrategy}
            id={module.id}
          >
            {module.lessons.length === 0 ? (
              <button
                onClick={() => onAddLesson(module.id)}
                className="w-full py-4 text-xs text-content-muted border border-dashed border-border-default rounded-lg hover:border-primary hover:text-primary transition-colors"
              >
                + Adicionar primeira aula
              </button>
            ) : (
              module.lessons.map((lesson) => (
                <SortableLesson
                  key={lesson.id}
                  lesson={lesson}
                  onEdit={onEditLesson}
                  onDelete={onDeleteLesson}
                />
              ))
            )}
          </SortableContext>

          {module.lessons.length > 0 && (
            <button
              onClick={() => onAddLesson(module.id)}
              className="w-full py-2 text-xs text-content-muted hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              <Plus size={12} /> Nova aula
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface DragDropLessonsProps {
  courseId:       string;
  initialModules: Module[];
}

export function DragDropLessons({ courseId, initialModules }: DragDropLessonsProps) {
  const { toasts, show, remove } = useToast();

  const [modules, setModules]       = useState<Module[]>(initialModules);
  const [collapsed, setCollapsed]   = useState<Record<string, boolean>>({});
  const [activeId, setActiveId]     = useState<UniqueIdentifier | null>(null);

  // Modals state
  const [moduloModal, setModuloModal]   = useState<{ open: boolean; data?: Module | null }>({ open: false });
  const [aulaModal, setAulaModal]       = useState<{ open: boolean; moduleId: string; data?: Lesson | null }>({ open: false, moduleId: "" });
  const [deleteModuloModal, setDeleteModuloModal] = useState<{ open: boolean; data?: Module | null }>({ open: false });
  const [deleteAulaModal, setDeleteAulaModal]     = useState<{ open: boolean; data?: Lesson | null }>({ open: false });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // ── Helpers ─────────────────────────────────────────────────────────────────

  function findModuleOfLesson(lessonId: string): Module | undefined {
    return modules.find((m) => m.lessons.some((l) => l.id === lessonId));
  }

  function isModuleId(id: string): boolean {
    return modules.some((m) => m.id === id);
  }

  // ── DnD callbacks ───────────────────────────────────────────────────────────

  function onDragStart({ active }: DragStartEvent) {
    setActiveId(active.id);
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;

    // Skip cross-module logic when dragging a module
    if (isModuleId(String(active.id))) return;

    const activeModuleId = findModuleOfLesson(String(active.id))?.id;
    const overLesson     = findModuleOfLesson(String(over.id));
    const overModuleId   = overLesson?.id ?? String(over.id);

    if (!activeModuleId || !overModuleId || activeModuleId === overModuleId) return;

    setModules((prev) => {
      const srcMod  = prev.find((m) => m.id === activeModuleId)!;
      const destMod = prev.find((m) => m.id === overModuleId)!;
      if (!destMod) return prev;
      const lesson  = srcMod.lessons.find((l) => l.id === active.id)!;

      const overIndex = destMod.lessons.findIndex((l) => l.id === over.id);
      const newIndex  = overIndex >= 0 ? overIndex : destMod.lessons.length;

      return prev.map((m) => {
        if (m.id === activeModuleId) {
          return { ...m, lessons: m.lessons.filter((l) => l.id !== active.id) };
        }
        if (m.id === overModuleId) {
          const lessons = [...m.lessons];
          lessons.splice(newIndex, 0, { ...lesson, moduleId: overModuleId });
          return { ...m, lessons };
        }
        return m;
      });
    });
  }

  async function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over || active.id === over.id) return;

    const activeIdStr = String(active.id);
    const overIdStr   = String(over.id);

    // ── Module reorder ───────────────────────────────────────────────────────
    if (isModuleId(activeIdStr)) {
      const oldIdx = modules.findIndex((m) => m.id === activeIdStr);
      const newIdx = modules.findIndex((m) => m.id === overIdStr);
      if (oldIdx === -1 || newIdx === -1 || oldIdx === newIdx) return;

      const reordered = arrayMove(modules, oldIdx, newIdx);
      setModules(reordered);

      const result = await reorderModulos(courseId, reordered.map((m) => m.id));
      if (!result.success) show(result.error, "error");
      return;
    }

    // ── Lesson reorder within same module ────────────────────────────────────
    const activeModule = findModuleOfLesson(activeIdStr);
    const overModule   = findModuleOfLesson(overIdStr);

    if (activeModule && overModule && activeModule.id === overModule.id) {
      const oldIndex = activeModule.lessons.findIndex((l) => l.id === active.id);
      const newIndex = activeModule.lessons.findIndex((l) => l.id === over.id);

      setModules((prev) =>
        prev.map((m) =>
          m.id === activeModule.id
            ? { ...m, lessons: arrayMove(m.lessons, oldIndex, newIndex) }
            : m
        )
      );
    }

    // Persist all lesson positions (deferred so state update has settled)
    setTimeout(async () => {
      const currentUpdates = modules.flatMap((m) =>
        m.lessons.map((l, i) => ({ id: l.id, moduleId: m.id, sortOrder: i }))
      );
      const result = await reorderAulasMultiModulo(courseId, currentUpdates);
      if (!result.success) show(result.error, "error");
    }, 0);
  }

  // ── Delete callbacks ────────────────────────────────────────────────────────

  async function handleDeleteModulo() {
    if (!deleteModuloModal.data) return;
    const result = await deleteModulo(deleteModuloModal.data.id);
    if (result.success) {
      setModules((prev) => prev.filter((m) => m.id !== deleteModuloModal.data!.id));
      show("Módulo deletado.", "success");
    } else {
      show(result.error, "error");
    }
    setDeleteModuloModal({ open: false });
  }

  async function handleDeleteAula() {
    if (!deleteAulaModal.data) return;
    const result = await deleteAula(deleteAulaModal.data.id);
    if (result.success) {
      setModules((prev) =>
        prev.map((m) => ({
          ...m,
          lessons: m.lessons.filter((l) => l.id !== deleteAulaModal.data!.id),
          _count: { lessons: m._count.lessons - (m.lessons.some((l) => l.id === deleteAulaModal.data!.id) ? 1 : 0) },
        }))
      );
      show("Aula deletada.", "success");
    } else {
      show(result.error, "error");
    }
    setDeleteAulaModal({ open: false });
  }

  // ── Overlay data ─────────────────────────────────────────────────────────────

  const activeModuleData = activeId
    ? modules.find((m) => m.id === String(activeId)) ?? null
    : null;
  const activeLessonData = activeId && !activeModuleData
    ? modules.flatMap((m) => m.lessons).find((l) => l.id === String(activeId)) ?? null
    : null;

  const allModulos = modules.map((m) => ({ id: m.id, title: m.title }));

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-heading-sm">Módulos e Aulas</h2>
        <Button
          size="sm"
          variant="outlined"
          leftIcon={<Plus size={13} />}
          onClick={() => setModuloModal({ open: true, data: null })}
        >
          Novo Módulo
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        {/* Outer SortableContext for module reordering */}
        <SortableContext
          items={modules.map((m) => m.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {modules.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-default p-10 text-center">
                <FolderOpen size={32} className="text-content-muted mx-auto mb-2" />
                <p className="text-sm text-content-muted">Nenhum módulo ainda.</p>
                <button
                  onClick={() => setModuloModal({ open: true, data: null })}
                  className="mt-3 text-xs text-primary hover:underline"
                >
                  + Criar primeiro módulo
                </button>
              </div>
            ) : (
              modules.map((module) => (
                <SortableModuleSection
                  key={module.id}
                  module={module}
                  collapsed={!!collapsed[module.id]}
                  onToggle={() => setCollapsed((p) => ({ ...p, [module.id]: !p[module.id] }))}
                  onEditModule={(m) => setModuloModal({ open: true, data: m })}
                  onDeleteModule={(m) => setDeleteModuloModal({ open: true, data: m })}
                  onAddLesson={(moduleId) => setAulaModal({ open: true, moduleId, data: null })}
                  onEditLesson={(l) => setAulaModal({ open: true, moduleId: l.moduleId, data: l })}
                  onDeleteLesson={(l) => setDeleteAulaModal({ open: true, data: l })}
                />
              ))
            )}
          </div>
        </SortableContext>

        {/* Drag overlays */}
        <DragOverlay>
          {activeModuleData && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-surface-elevated border border-primary shadow-glow-sm opacity-95">
              <GripVertical size={14} className="text-primary" />
              <FolderOpen size={14} className="text-primary" />
              <span className="text-sm font-semibold text-content-primary">{activeModuleData.title}</span>
              <span className="text-xs text-content-muted ml-auto">{activeModuleData._count.lessons} aula(s)</span>
            </div>
          )}
          {activeLessonData && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-surface-elevated border border-primary shadow-glow-sm opacity-95">
              <GripVertical size={14} className="text-primary" />
              <Play size={12} className="text-primary" />
              <p className="text-xs font-medium text-content-primary">{activeLessonData.title}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {/* Módulo Modal */}
      <ModuloModal
        open={moduloModal.open}
        courseId={courseId}
        modulo={moduloModal.data}
        onClose={(r) => {
          const wasCreate = !moduloModal.data;
          setModuloModal({ open: false });
          if (r?.success) {
            show(r.message ?? "Salvo.", "success");
            if (r.data) {
              if (wasCreate) {
                setModules((prev) => [
                  ...prev,
                  { ...r.data!, lessons: [], _count: { lessons: 0 } },
                ]);
              } else {
                setModules((prev) =>
                  prev.map((m) =>
                    m.id === r.data!.id ? { ...m, ...r.data! } : m
                  )
                );
              }
            }
          }
        }}
      />

      {/* Aula Modal */}
      <AulaModal
        open={aulaModal.open}
        moduleId={aulaModal.moduleId}
        modulos={allModulos}
        aula={aulaModal.data}
        onClose={(r) => {
          const wasCreate      = !aulaModal.data;
          const editedLessonId = aulaModal.data?.id;
          setAulaModal({ open: false, moduleId: "" });

          if (r?.success) {
            show(r.message ?? "Salvo.", "success");
            if (r.data) {
              if (wasCreate) {
                // Append new lesson (no files yet)
                setModules((prev) =>
                  prev.map((m) =>
                    m.id === r.data!.moduleId
                      ? {
                          ...m,
                          lessons: [
                            ...m.lessons,
                            { ...r.data!, files: [], _count: { files: 0 } },
                          ],
                          _count: { lessons: m._count.lessons + 1 },
                        }
                      : m
                  )
                );
              } else {
                // Merge updated fields + sync files (add/delete) in one pass
                setModules((prev) =>
                  prev.map((m) => ({
                    ...m,
                    lessons: m.lessons.map((l) =>
                      l.id === r.data!.id
                        ? { ...l, ...r.data!, files: r.files ?? l.files }
                        : l
                    ),
                  }))
                );
              }
            }
          } else if (!wasCreate && editedLessonId && r?.files !== undefined) {
            // Modal closed without saving (Cancel) but files may have changed
            // (e.g. a file was deleted — which is immediate — then Cancel was clicked)
            setModules((prev) =>
              prev.map((m) => ({
                ...m,
                lessons: m.lessons.map((l) =>
                  l.id === editedLessonId ? { ...l, files: r.files! } : l
                ),
              }))
            );
          }
        }}
      />

      {/* Delete Módulo */}
      <DeleteModal
        open={deleteModuloModal.open}
        onClose={() => setDeleteModuloModal({ open: false })}
        onConfirm={handleDeleteModulo}
        title="Deletar Módulo"
        description={`Deletar "${deleteModuloModal.data?.title}"? O módulo só pode ser deletado se não possuir aulas.`}
        confirmLabel="Deletar Módulo"
      />

      {/* Delete Aula */}
      <DeleteModal
        open={deleteAulaModal.open}
        onClose={() => setDeleteAulaModal({ open: false })}
        onConfirm={handleDeleteAula}
        title="Deletar Aula"
        description={`Deletar "${deleteAulaModal.data?.title}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Deletar Aula"
      />

      <ToastContainer toasts={toasts} onRemove={remove} />
    </>
  );
}
