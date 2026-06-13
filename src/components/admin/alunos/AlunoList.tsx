"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Eye, Users, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { AlunoModal } from "./AlunoModal";
import { ConfirmTypeModal } from "@/components/admin/shared/ConfirmTypeModal";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import { deleteAluno } from "@/actions/admin/aluno.actions";

type Aluno = {
  id: string; email: string; isActive: boolean; createdAt: Date;
  profile: { firstName: string; lastName: string } | null;
  avatar: { url: string } | null;
  _count: { fieldAccess: number };
};

export function AlunoList({ alunos }: { alunos: Aluno[] }) {
  const router = useRouter();
  const { toasts, show, remove } = useToast();
  const [createOpen, setCreateOpen]     = useState(false);
  const [editTarget, setEditTarget]     = useState<Aluno | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Aluno | null>(null);

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteAluno(deleteTarget.id, "DELETAR ALUNO");
    if (result.success) {
      show(result.message ?? "Aluno deletado.", "success");
    } else {
      show(result.error, "error");
    }
    setDeleteTarget(null);
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-md">Alunos</h1>
          <p className="text-sm text-content-secondary mt-0.5">{alunos.length} aluno(s)</p>
        </div>
        <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setCreateOpen(true)}>
          Novo Aluno
        </Button>
      </div>

      {alunos.length === 0 ? (
        <div className="rounded-xl bg-surface-raised border border-border-subtle p-12 text-center">
          <Users size={40} className="text-content-muted mx-auto mb-3" />
          <p className="text-sm font-medium text-content-primary mb-1">Nenhum aluno cadastrado</p>
          <Button size="sm" onClick={() => setCreateOpen(true)} leftIcon={<Plus size={14} />}>
            Cadastrar primeiro aluno
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-border-subtle overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-raised border-b border-border-subtle">
                <th className="text-left px-4 py-3 text-label">Aluno</th>
                <th className="text-left px-4 py-3 text-label hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-3 text-label hidden sm:table-cell">Campos</th>
                <th className="text-left px-4 py-3 text-label">Status</th>
                <th className="text-right px-4 py-3 text-label">Ações</th>
              </tr>
            </thead>
            <tbody>
              {alunos.map((aluno, i) => {
                const name = aluno.profile
                  ? `${aluno.profile.firstName} ${aluno.profile.lastName}`
                  : aluno.email;

                return (
                  <tr
                    key={aluno.id}
                    className={`border-b border-border-subtle last:border-0 hover:bg-surface-elevated transition-colors ${i % 2 === 0 ? "bg-surface-base" : "bg-surface-raised/50"}`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={name} size="sm" src={aluno.avatar?.url} />
                        <p className="font-medium text-content-primary">{name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell text-content-secondary text-xs">
                      {aluno.email}
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <Badge variant={aluno._count.fieldAccess > 0 ? "primary" : "neutral"} size="sm">
                        {aluno._count.fieldAccess} campo(s)
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      {aluno.isActive ? (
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
                          onClick={() => router.push(`/admin/alunos/${aluno.id}`)}
                          className="p-1.5 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
                          title="Ver detalhes"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => setEditTarget(aluno)}
                          className="p-1.5 rounded-lg text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(aluno)}
                          className="p-1.5 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AlunoModal
        open={createOpen}
        onClose={(r) => {
          setCreateOpen(false);
          if (r?.success) show(r.message ?? "Aluno criado.", "success");
        }}
      />

      <AlunoModal
        open={!!editTarget}
        aluno={editTarget}
        onClose={(r) => {
          setEditTarget(null);
          if (r?.success) show(r.message ?? "Atualizado.", "success");
        }}
      />

      <ConfirmTypeModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Deletar Aluno"
        description={`Você está prestes a deletar o aluno "${deleteTarget?.profile ? `${deleteTarget.profile.firstName} ${deleteTarget.profile.lastName}` : deleteTarget?.email}". Todos os dados serão removidos permanentemente.`}
        confirmPhrase="DELETAR ALUNO"
      />

      <ToastContainer toasts={toasts} onRemove={remove} />
    </>
  );
}
