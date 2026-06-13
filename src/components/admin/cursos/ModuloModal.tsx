"use client";

import { useEffect, useState, useTransition } from "react";
import { FormModal } from "@/components/admin/shared/FormModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createModulo, updateModulo, type ModuloData } from "@/actions/admin/modulo.actions";

type ModuloFormData = { id: string; title: string; description: string | null; isPublished: boolean; courseId: string };

interface ModuloForm {
  title:       string;
  description: string;
  isPublished: boolean;
}

interface ModuloModalProps {
  open:     boolean;
  onClose:  (result?: { success: boolean; message?: string; data?: ModuloData }) => void;
  courseId: string;
  modulo?:  ModuloFormData | null;
}

function emptyForm(modulo?: ModuloFormData | null): ModuloForm {
  return {
    title:       modulo?.title       ?? "",
    description: modulo?.description ?? "",
    isPublished: modulo?.isPublished ?? false,
  };
}

export function ModuloModal({ open, onClose, courseId, modulo }: ModuloModalProps) {
  const isEdit = !!modulo;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [form, setForm] = useState<ModuloForm>(emptyForm(modulo));

  useEffect(() => {
    setForm(emptyForm(modulo));
    setServerError(null);
  }, [modulo, open]);

  function set<K extends keyof ModuloForm>(key: K, value: ModuloForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || form.title.length < 2) { setServerError("Título deve ter pelo menos 2 caracteres."); return; }
    setServerError(null);

    startTransition(async () => {
      const payload = { ...form, courseId, sortOrder: 0 };
      const result  = isEdit
        ? await updateModulo(modulo!.id, payload)
        : await createModulo(payload);

      if (!result.success) setServerError(result.error);
      else onClose({ success: true, message: result.message, data: result.data });
    });
  }

  return (
    <FormModal open={open} onClose={() => onClose()} title={isEdit ? "Editar Módulo" : "Novo Módulo"} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Título do Módulo *"
          placeholder="Ex: Fundamentos de Harmonia"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />

        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">Descrição</label>
          <textarea
            rows={3}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
            placeholder="Descrição do módulo..."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-border-default accent-primary"
            checked={form.isPublished}
            onChange={(e) => set("isPublished", e.target.checked)}
          />
          <span className="text-sm text-content-secondary">Módulo publicado</span>
        </label>

        {serverError && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => onClose()}>Cancelar</Button>
          <Button size="sm" loading={isPending}>
            {isEdit ? "Salvar" : "Criar Módulo"}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
