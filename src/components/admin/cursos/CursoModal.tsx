"use client";

import { useEffect, useState, useTransition } from "react";
import { FormModal } from "@/components/admin/shared/FormModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { generateSlug } from "@/lib/utils/slug";
import { createCurso, updateCurso } from "@/actions/admin/curso.actions";

type Campo = { id: string; name: string; maxLevels: number };
type Curso = {
  id: string; fieldId: string; title: string; slug: string;
  description?: string | null; imageUrl?: string | null; thumbnailUrl?: string | null;
  checkoutUrl?: string | null; stripePriceId?: string | null;
  level: number; sortOrder: number;
  isPublished: boolean; isActive: boolean;
};

interface CursoForm {
  fieldId:      string;
  title:        string;
  slug:         string;
  description:  string;
  imageUrl:     string;
  thumbnailUrl: string;
  checkoutUrl:   string;
  stripePriceId: string;
  level:         number;
  sortOrder:    number;
  isPublished:  boolean;
  isActive:     boolean;
}

interface CursoModalProps {
  open:    boolean;
  onClose: (result?: { success: boolean; message?: string; cursoId?: string }) => void;
  campos:  Campo[];
  curso?:  Curso | null;
}

function emptyForm(campos: Campo[], curso?: Curso | null): CursoForm {
  return {
    fieldId:      curso?.fieldId      ?? (campos[0]?.id ?? ""),
    title:        curso?.title        ?? "",
    slug:         curso?.slug         ?? "",
    description:  curso?.description  ?? "",
    imageUrl:     curso?.imageUrl     ?? "",
    thumbnailUrl: curso?.thumbnailUrl ?? "",
    checkoutUrl:   curso?.checkoutUrl   ?? "",
    stripePriceId: curso?.stripePriceId ?? "",
    level:         curso?.level         ?? 1,
    sortOrder:    curso?.sortOrder    ?? 0,
    isPublished:  curso?.isPublished  ?? false,
    isActive:     curso?.isActive     ?? true,
  };
}

export function CursoModal({ open, onClose, campos, curso }: CursoModalProps) {
  const isEdit = !!curso;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [form, setForm] = useState<CursoForm>(emptyForm(campos, curso));
  const [slugEdited, setSlugEdited] = useState(false);

  const maxLevels = campos.find((c) => c.id === form.fieldId)?.maxLevels ?? 20;

  useEffect(() => {
    setForm(emptyForm(campos, curso));
    setSlugEdited(false);
    setServerError(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curso, open]);

  function set<K extends keyof CursoForm>(key: K, value: CursoForm[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !isEdit && !slugEdited) {
        next.slug = generateSlug(String(value));
      }
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fieldId)                         { setServerError("Selecione um campo.");                                  return; }
    if (!form.title || form.title.length < 2)  { setServerError("Título deve ter pelo menos 2 caracteres.");             return; }
    if (!form.slug  || form.slug.length  < 2)  { setServerError("Slug inválido.");                                       return; }
    setServerError(null);

    startTransition(async () => {
      const result = isEdit
        ? await updateCurso(curso!.id, form)
        : await createCurso(form);

      if (!result.success) {
        setServerError(result.error);
      } else {
        const cursoId = isEdit
          ? curso!.id
          : (result as { success: true; data: { id: string } }).data.id;
        onClose({ success: true, message: result.message, cursoId });
      }
    });
  }

  return (
    <FormModal open={open} onClose={() => onClose()} title={isEdit ? "Editar Curso" : "Novo Curso"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-content-secondary block mb-1.5">Campo *</label>
            <select
              className="w-full h-10 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
              value={form.fieldId}
              onChange={(e) => set("fieldId", e.target.value)}
            >
              <option value="">Selecione um campo</option>
              {campos.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-content-secondary block mb-1.5">
              Nível (1–{maxLevels})
            </label>
            <input
              type="number"
              min={1}
              max={maxLevels}
              value={form.level}
              onChange={(e) => set("level", Number(e.target.value))}
              className="w-full h-10 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
            />
          </div>
        </div>

        <Input
          label="Título do Curso *"
          placeholder="Ex: Teoria Musical Avançada"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />

        <Input
          label="Slug"
          placeholder="teoria-musical-avancada"
          hint="Gerado automaticamente a partir do título."
          value={form.slug}
          onChange={(e) => { setSlugEdited(true); set("slug", e.target.value); }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="URL da Imagem (Cloudflare)"
            placeholder="https://..."
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
          />
          <Input
            label="URL do Thumbnail (Cloudflare)"
            placeholder="https://..."
            value={form.thumbnailUrl}
            onChange={(e) => set("thumbnailUrl", e.target.value)}
          />
        </div>

        <Input
          label="URL de Checkout / Vendas"
          placeholder="https://..."
          value={form.checkoutUrl}
          onChange={(e) => set("checkoutUrl", e.target.value)}
        />

        <Input
          label="Stripe Price ID"
          placeholder="price_xxxxxxxxxxxxxxxx"
          value={form.stripePriceId}
          onChange={(e) => set("stripePriceId", e.target.value)}
        />

        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">Descrição</label>
          <textarea
            rows={8}
            placeholder="Descrição do curso..."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-y"
          />
        </div>

        <Input
          label="Ordem"
          type="number"
          min={0}
          value={form.sortOrder}
          onChange={(e) => set("sortOrder", Number(e.target.value))}
        />

        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border-default accent-primary"
              checked={form.isPublished}
              onChange={(e) => set("isPublished", e.target.checked)}
            />
            <span className="text-sm text-content-secondary">Publicado</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border-default accent-primary"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
            />
            <span className="text-sm text-content-secondary">Ativo</span>
          </label>
        </div>

        {serverError && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => onClose()}>Cancelar</Button>
          <Button size="sm" loading={isPending}>{isEdit ? "Salvar" : "Criar Curso"}</Button>
        </div>
      </form>
    </FormModal>
  );
}
