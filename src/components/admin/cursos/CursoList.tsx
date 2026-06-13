"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Trash2, Copy, BookOpen, Eye } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CursoModal } from "./CursoModal";
import { DeleteModal } from "@/components/admin/shared/DeleteModal";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import { deleteCurso, duplicateCurso } from "@/actions/admin/curso.actions";

type Campo  = { id: string; name: string; maxLevels: number };
type Curso  = {
  id: string; fieldId: string; title: string; slug: string;
  description?: string | null; imageUrl?: string | null; thumbnailUrl?: string | null;
  level: number; sortOrder: number; isPublished: boolean; isActive: boolean;
  field: { name: string };
  _count: { modules: number };
};

export function CursoList({ cursos, campos }: { cursos: Curso[]; campos: Campo[] }) {
  const router = useRouter();
  const { toasts, show, remove } = useToast();
  const [createOpen, setCreateOpen]     = useState(false);
  const [editTarget, setEditTarget]     = useState<Curso | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Curso | null>(null);

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteCurso(deleteTarget.id);
    if (result.success) {
      show(result.message ?? "Deletado.", "success");
      router.refresh();
    } else {
      show(result.error, "error");
    }
    setDeleteTarget(null);
  }

  async function handleDuplicate(id: string) {
    const result = await duplicateCurso(id);
    if (result.success) {
      show("Curso duplicado com sucesso.", "success");
      if (result.data) router.push(`/admin/cursos/${result.data.id}`);
    } else {
      show(result.error, "error");
    }
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-md">Cursos</h1>
          <p className="text-sm text-content-secondary mt-0.5">{cursos.length} curso(s)</p>
        </div>
        <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
          Novo Curso
        </Button>
      </div>

      {cursos.length === 0 ? (
        <div className="rounded-xl bg-surface-raised border border-border-subtle p-12 text-center">
          <BookOpen size={40} className="text-content-muted mx-auto mb-3" />
          <p className="text-sm font-medium text-content-primary mb-1">Nenhum curso cadastrado</p>
          <p className="text-xs text-content-muted mb-4">Crie o primeiro curso da plataforma.</p>
          <Button size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus size={14} />}>
            Criar primeiro curso
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cursos.map((curso) => (
            <div
              key={curso.id}
              className="rounded-xl bg-surface-raised border border-border-subtle overflow-hidden hover:border-border-default transition-all group"
            >
              {/* Thumbnail */}
              <div className="relative h-36 bg-gradient-primary">
                {curso.thumbnailUrl && (
                  <Image
                    src={curso.thumbnailUrl}
                    alt={curso.title}
                    fill
                    className="object-cover"
                  />
                )}
                <div className="absolute top-2 left-2 flex gap-1">
                  <Badge variant="primary" size="sm">{curso.field.name}</Badge>
                  <Badge variant="neutral" size="sm">N{curso.level}</Badge>
                </div>
                <div className="absolute top-2 right-2">
                  {curso.isPublished ? (
                    <Badge variant="success" size="sm" dot>Publicado</Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">Rascunho</Badge>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-semibold text-content-primary line-clamp-1 mb-1">{curso.title}</h3>
                {curso.description && (
                  <p className="text-xs text-content-muted line-clamp-2 mb-3">{curso.description}</p>
                )}
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-content-muted">
                    {curso._count.modules} módulo(s)
                  </p>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-success/15 text-success border border-success/30">
                    Nível {curso.level}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="px-4 pb-4 flex items-center gap-1.5 border-t border-border-subtle pt-3">
                <Button
                  variant="outlined"
                  size="sm"
                  leftIcon={<Eye size={13} />}
                  onClick={() => router.push(`/admin/cursos/${curso.id}`)}
                  className="flex-1"
                >
                  Gerenciar
                </Button>
                <button
                  onClick={() => setEditTarget(curso)}
                  className="p-2 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
                  title="Editar"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => handleDuplicate(curso.id)}
                  className="p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
                  title="Duplicar"
                >
                  <Copy size={13} />
                </button>
                <button
                  onClick={() => setDeleteTarget(curso)}
                  className="p-2 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
                  title="Deletar"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CursoModal
        open={createOpen}
        campos={campos}
        onClose={(r) => {
          setCreateOpen(false);
          if (r?.success) {
            show(r.message ?? "Curso criado.", "success");
            if (r.cursoId) router.push(`/admin/cursos/${r.cursoId}`);
          }
        }}
      />

      <CursoModal
        open={!!editTarget}
        campos={campos}
        curso={editTarget}
        onClose={(r) => {
          setEditTarget(null);
          if (r?.success) {
            show(r.message ?? "Atualizado.", "success");
            router.refresh();
          }
        }}
      />

      <DeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Deletar Curso"
        description={`Deletar "${deleteTarget?.title}"? Módulos e aulas vinculados também serão removidos. Esta ação é irreversível.`}
        confirmLabel="Deletar Curso"
      />

      <ToastContainer toasts={toasts} onRemove={remove} />
    </>
  );
}
