"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown, Layers } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import { DeleteModal } from "@/components/admin/shared/DeleteModal";
import { addAcesso, removeAcesso, updateNivel } from "@/actions/admin/aluno.actions";

type Campo  = { id: string; name: string; maxLevels: number };
type Acesso = {
  id: string; fieldId: string; currentLevel: number; isActive: boolean;
  expiresAt: Date | null; field: { name: string; maxLevels: number };
};

interface AcessoManagerProps {
  studentId: string;
  acessos:   Acesso[];
  campos:    Campo[];
}

export function AcessoManager({ studentId, acessos, campos }: AcessoManagerProps) {
  const { toasts, show, remove } = useToast();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<Acesso | null>(null);
  const [addingField, setAddingField]   = useState(false);
  const [selectedField, setSelectedField] = useState("");
  const [selectedLevel, setSelectedLevel] = useState(1);

  const availableFields = campos.filter(
    (c) => !acessos.some((a) => a.fieldId === c.id)
  );

  function handleNivel(acesso: Acesso, delta: number) {
    const newLevel = Math.max(1, Math.min(acesso.field.maxLevels, acesso.currentLevel + delta));
    startTransition(async () => {
      const result = await updateNivel(studentId, acesso.fieldId, newLevel);
      if (!result.success) show(result.error, "error");
      else show(result.message ?? "Nível atualizado.", "success");
    });
  }

  async function handleAdd() {
    if (!selectedField) return;
    const result = await addAcesso({
      studentId,
      fieldId:      selectedField,
      currentLevel: selectedLevel,
      isActive:     true,
    });
    if (result.success) {
      show("Acesso adicionado.", "success");
      setAddingField(false);
      setSelectedField("");
      setSelectedLevel(1);
    } else {
      show(result.error, "error");
    }
  }

  async function handleRemove() {
    if (!deleteTarget) return;
    const result = await removeAcesso(studentId, deleteTarget.fieldId);
    if (result.success) show("Acesso removido.", "success");
    else show(result.error, "error");
    setDeleteTarget(null);
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-title">Acesso por Campos</h3>
          {availableFields.length > 0 && (
            <Button
              size="sm"
              variant="outlined"
              leftIcon={<Plus size={13} />}
              onClick={() => setAddingField(!addingField)}
            >
              Adicionar Campo
            </Button>
          )}
        </div>

        {/* Add campo form */}
        {addingField && availableFields.length > 0 && (
          <div className="rounded-xl bg-surface-elevated border border-border-default p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-content-secondary block mb-1.5">Campo</label>
                <select
                  value={selectedField}
                  onChange={(e) => setSelectedField(e.target.value)}
                  className="w-full h-9 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary"
                >
                  <option value="">Selecione...</option>
                  {availableFields.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-content-secondary block mb-1.5">Nível inicial</label>
                <input
                  type="number"
                  min={1}
                  max={campos.find((c) => c.id === selectedField)?.maxLevels ?? 20}
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(Number(e.target.value))}
                  className="w-full h-9 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd} disabled={!selectedField}>
                Confirmar Acesso
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setAddingField(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        )}

        {/* Acessos list */}
        {acessos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-default p-6 text-center">
            <Layers size={28} className="text-content-muted mx-auto mb-2" />
            <p className="text-sm text-content-muted">Nenhum campo liberado para este aluno.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {acessos.map((acesso) => (
              <div
                key={acesso.id}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-raised border border-border-subtle"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Layers size={14} className="text-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-content-primary">{acesso.field.name}</p>
                  {acesso.expiresAt && (
                    <p className="text-xs text-content-muted">
                      Expira: {new Date(acesso.expiresAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>

                {/* Level controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNivel(acesso, -1)}
                    disabled={acesso.currentLevel <= 1 || isPending}
                    className="p-1 rounded text-content-muted hover:text-content-primary disabled:opacity-30 transition-colors"
                  >
                    <ChevronDown size={14} />
                  </button>
                  <div className="flex flex-col items-center min-w-[48px]">
                    <span className="text-base font-bold text-content-primary">
                      {acesso.currentLevel}
                    </span>
                    <span className="text-[10px] text-content-muted">
                      de {acesso.field.maxLevels}
                    </span>
                  </div>
                  <button
                    onClick={() => handleNivel(acesso, 1)}
                    disabled={acesso.currentLevel >= acesso.field.maxLevels || isPending}
                    className="p-1 rounded text-content-muted hover:text-content-primary disabled:opacity-30 transition-colors"
                  >
                    <ChevronUp size={14} />
                  </button>
                </div>

                <Badge variant={acesso.isActive ? "success" : "neutral"} size="sm">
                  {acesso.isActive ? "Ativo" : "Inativo"}
                </Badge>

                <button
                  onClick={() => setDeleteTarget(acesso)}
                  className="p-1.5 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <DeleteModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleRemove}
        title="Remover Acesso"
        description={`Remover o acesso ao campo "${deleteTarget?.field.name}"? O aluno perderá acesso a todos os cursos deste campo.`}
        confirmLabel="Remover Acesso"
      />

      <ToastContainer toasts={toasts} onRemove={remove} />
    </>
  );
}
