"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Copy, Layers, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CampoModal } from "./CampoModal";
import { DeleteModal } from "@/components/admin/shared/DeleteModal";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import { deleteCampo, duplicateCampo } from "@/actions/admin/campo.actions";

type Campo = {
  id: string; name: string; slug: string; description: string | null;
  imageUrl: string | null; maxLevels: number; sortOrder: number; isActive: boolean;
  _count: { courses: number };
};

export function CampoList({ campos }: { campos: Campo[] }) {
  const router = useRouter();
  const { toasts, show, remove } = useToast();
  const [createOpen, setCreateOpen]       = useState(false);
  const [editTarget, setEditTarget]       = useState<Campo | null>(null);
  const [deleteTarget, setDeleteTarget]   = useState<Campo | null>(null);

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteCampo(deleteTarget.id);
    if (result.success) {
      show(result.message ?? "Deletado.", "success");
      router.refresh();
    } else {
      show(result.error, "error");
    }
    setDeleteTarget(null);
  }

  async function handleDuplicate(id: string) {
    const result = await duplicateCampo(id);
    if (result.success) {
      show("Campo duplicado.", "success");
      router.refresh();
    } else {
      show(result.error, "error");
    }
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-md">Campos</h1>
          <p className="text-sm text-content-secondary mt-0.5">
            {campos.length} campo(s) cadastrado(s)
          </p>
        </div>
        <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
          Novo Campo
        </Button>
      </div>

      {/* Empty */}
      {campos.length === 0 && (
        <div className="rounded-xl bg-surface-raised border border-border-subtle p-12 text-center">
          <Layers size={40} className="text-content-muted mx-auto mb-3" />
          <p className="text-sm font-medium text-content-primary mb-1">Nenhum campo cadastrado</p>
          <p className="text-xs text-content-muted mb-4">
            Campos são as áreas da sua plataforma (ex: Música, Saúde).
          </p>
          <Button size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus size={14} />}>
            Criar primeiro campo
          </Button>
        </div>
      )}

      {/* Table */}
      {campos.length > 0 && (
        <div className="rounded-xl border border-border-subtle overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-raised border-b border-border-subtle">
                <th className="text-left px-4 py-3 text-label">Campo</th>
                <th className="text-left px-4 py-3 text-label hidden md:table-cell">Slug</th>
                <th className="text-left px-4 py-3 text-label hidden lg:table-cell">Níveis</th>
                <th className="text-left px-4 py-3 text-label hidden sm:table-cell">Cursos</th>
                <th className="text-left px-4 py-3 text-label">Status</th>
                <th className="text-right px-4 py-3 text-label">Ações</th>
              </tr>
            </thead>
            <tbody>
              {campos.map((campo, i) => (
                <tr
                  key={campo.id}
                  className={`border-b border-border-subtle last:border-0 hover:bg-surface-elevated transition-colors ${i % 2 === 0 ? "bg-surface-base" : "bg-surface-raised/50"}`}
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Layers size={14} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-content-primary">{campo.name}</p>
                        {campo.description && (
                          <p className="text-xs text-content-muted line-clamp-1 hidden lg:block">
                            {campo.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden md:table-cell">
                    <code className="text-xs text-content-muted bg-surface-elevated px-1.5 py-0.5 rounded">
                      {campo.slug}
                    </code>
                  </td>
                  <td className="px-4 py-3.5 hidden lg:table-cell text-content-secondary">
                    {campo.maxLevels}
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <Badge variant={campo._count.courses > 0 ? "primary" : "neutral"} size="sm">
                      {campo._count.courses}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {campo.isActive ? (
                      <span className="flex items-center gap-1 text-xs text-success">
                        <CheckCircle size={12} /> Ativo
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-content-muted">
                        <XCircle size={12} /> Inativo
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleDuplicate(campo.id)}
                        className="p-1.5 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-hover transition-colors"
                        title="Duplicar"
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        onClick={() => setEditTarget(campo)}
                        className="p-1.5 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
                        title="Editar"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(campo)}
                        className="p-1.5 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
                        title="Deletar"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      <CampoModal
        open={createOpen}
        onClose={(r) => {
          setCreateOpen(false);
          if (r?.success) {
            show(r.message ?? "Criado.", "success");
            router.refresh();
          }
        }}
      />

      <CampoModal
        open={!!editTarget}
        campo={editTarget}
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
        title="Deletar Campo"
        description={`Tem certeza que deseja deletar o campo "${deleteTarget?.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Deletar Campo"
      />

      <ToastContainer toasts={toasts} onRemove={remove} />
    </>
  );
}
