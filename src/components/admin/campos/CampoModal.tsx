"use client";

import { useEffect, useState, useTransition } from "react";
import { FormModal } from "@/components/admin/shared/FormModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { generateSlug } from "@/lib/utils/slug";
import { createCampo, updateCampo } from "@/actions/admin/campo.actions";

interface CampoForm {
  name:        string;
  slug:        string;
  description: string;
  imageUrl:    string;
  maxLevels:   number;
  sortOrder:   number;
  isActive:    boolean;
  idioma:      "PT" | "ES";
}

type CampoData = {
  id: string; name: string; slug: string; description?: string | null;
  imageUrl?: string | null; maxLevels: number; sortOrder: number; isActive: boolean;
  idioma?: "PT" | "ES" | null;
};

interface CampoModalProps {
  open:    boolean;
  onClose: (result?: { success: boolean; message?: string }) => void;
  campo?:  CampoData | null;
}

function emptyForm(campo?: CampoData | null): CampoForm {
  return {
    name:        campo?.name        ?? "",
    slug:        campo?.slug        ?? "",
    description: campo?.description ?? "",
    imageUrl:    campo?.imageUrl    ?? "",
    maxLevels:   campo?.maxLevels   ?? 20,
    sortOrder:   campo?.sortOrder   ?? 0,
    isActive:    campo?.isActive    ?? true,
    idioma:      campo?.idioma      ?? "PT",
  };
}

export function CampoModal({ open, onClose, campo }: CampoModalProps) {
  const isEdit = !!campo;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [form, setForm] = useState<CampoForm>(emptyForm(campo));
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    setForm(emptyForm(campo));
    setSlugEdited(false);
    setServerError(null);
  }, [campo, open]);

  function set<K extends keyof CampoForm>(key: K, value: CampoForm[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "name" && !isEdit && !slugEdited) {
        next.slug = generateSlug(String(value));
      }
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || form.name.length < 2) { setServerError("Nome deve ter pelo menos 2 caracteres."); return; }
    if (!form.slug || form.slug.length < 2) { setServerError("Slug inválido."); return; }
    if (!form.idioma) { setServerError("Selecione o idioma do campus."); return; }
    setServerError(null);

    startTransition(async () => {
      const result = isEdit
        ? await updateCampo(campo!.id, form)
        : await createCampo(form);

      if (!result.success) setServerError(result.error);
      else onClose({ success: true, message: result.message });
    });
  }

  return (
    <FormModal open={open} onClose={() => onClose()} title={isEdit ? "Editar Campo" : "Novo Campo"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Nome do Campo"
          placeholder="Ex: Música, Saúde, Desenvolvimento"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
        />

        <Input
          label="Slug"
          placeholder="musica"
          hint="Gerado automaticamente a partir do nome."
          value={form.slug}
          onChange={(e) => { setSlugEdited(true); set("slug", e.target.value); }}
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Máx. Níveis"
            type="number"
            min={1}
            max={20}
            value={form.maxLevels}
            onChange={(e) => set("maxLevels", Number(e.target.value))}
          />
          <Input
            label="Ordem"
            type="number"
            min={0}
            value={form.sortOrder}
            onChange={(e) => set("sortOrder", Number(e.target.value))}
          />
        </div>

        <Input
          label="URL da Imagem (Cloudflare)"
          placeholder="https://..."
          value={form.imageUrl}
          onChange={(e) => set("imageUrl", e.target.value)}
        />

        {/* Idioma — obrigatório */}
        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">
            Idioma do Campus <span className="text-danger">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["PT", "ES"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => set("idioma", lang)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                  form.idioma === lang
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border-default bg-surface-interactive text-content-secondary hover:border-primary/40"
                }`}
              >
                <span className="text-lg">{lang === "PT" ? "🇧🇷" : "🇪🇸"}</span>
                {lang === "PT" ? "Português" : "Español"}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-content-muted mt-1.5">
            Define o idioma da interface para os alunos deste campus.
          </p>
        </div>

        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">Descrição</label>
          <textarea
            rows={3}
            placeholder="Descrição do campo..."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-border-default accent-primary"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
          />
          <span className="text-sm text-content-secondary">Campo ativo e visível</span>
        </label>

        {serverError && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => onClose()}>Cancelar</Button>
          <Button size="sm" loading={isPending}>{isEdit ? "Salvar" : "Criar Campo"}</Button>
        </div>
      </form>
    </FormModal>
  );
}
