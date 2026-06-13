"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Rss, ExternalLink, Calendar, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createAppUpdate, updateAppUpdate, deleteAppUpdate } from "@/actions/admin/update.actions";
import type { UpdateInput } from "@/actions/admin/update.actions";

function Pencil({ size, className }: { size: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>
    </svg>
  );
}

type Update = {
  id:        string;
  title:     string;
  body:      string | null;
  imageUrl:  string | null;
  linkUrl:   string | null;
  isActive:  boolean;
  sortOrder: number;
  publishAt: Date;
};

// ── Form ──────────────────────────────────────────────────────────────────────
function UpdateForm({
  initial,
  sortOrder,
  loading,
  onSave,
  onCancel,
}: {
  initial?:  Partial<Update>;
  sortOrder: number;
  loading:   boolean;
  onSave:    (data: UpdateInput) => void;
  onCancel:  () => void;
}) {
  const [title,     setTitle]     = useState(initial?.title     ?? "");
  const [body,      setBody]      = useState(initial?.body      ?? "");
  const [imageUrl,  setImageUrl]  = useState(initial?.imageUrl  ?? "");
  const [linkUrl,   setLinkUrl]   = useState(initial?.linkUrl   ?? "");
  const [isActive,  setIsActive]  = useState(initial?.isActive  ?? true);
  const [publishAt, setPublishAt] = useState(
    initial?.publishAt
      ? new Date(initial.publishAt).toISOString().slice(0, 16)
      : new Date().toISOString().slice(0, 16)
  );

  return (
    <div className="p-4 rounded-xl bg-surface-elevated border border-border-default space-y-3">
      <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide">
        {initial?.id ? "Editar Atualização" : "Nova Atualização"}
      </p>

      {/* Title */}
      <div className="space-y-1.5">
        <label className="text-xs text-content-secondary">Título *</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Nova aula disponível!"
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
      </div>

      {/* Body */}
      <div className="space-y-1.5">
        <label className="text-xs text-content-secondary">Texto (opcional)</label>
        <textarea
          rows={3}
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Descrição, dica, oferta..."
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary resize-none"
        />
      </div>

      {/* Image URL */}
      <div className="space-y-1.5">
        <label className="text-xs text-content-secondary">URL da imagem (Cloudflare — opcional)</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://pub-xxx.r2.dev/imagem.jpg"
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
        {imageUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-surface-overlay border border-border-subtle">
            <img src={imageUrl} alt="preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          </div>
        )}
      </div>

      {/* Link URL */}
      <div className="space-y-1.5">
        <label className="text-xs text-content-secondary">Link ao clicar (opcional)</label>
        <input
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="https://..."
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
      </div>

      {/* Scheduling + Active */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs text-content-secondary">Publicar a partir de</label>
          <input
            type="datetime-local"
            value={publishAt}
            onChange={(e) => setPublishAt(e.target.value)}
            className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary focus:outline-none focus:border-primary"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-content-secondary">Estado</label>
          <label className="flex items-center gap-2 cursor-pointer mt-2.5">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="w-4 h-4 rounded accent-primary" />
            <span className="text-sm text-content-secondary">Ativo</span>
          </label>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          loading={loading}
          onClick={() => onSave({
            title,
            body:      body      || undefined,
            imageUrl:  imageUrl  || undefined,
            linkUrl:   linkUrl   || undefined,
            isActive,
            sortOrder: initial?.sortOrder ?? sortOrder,
            publishAt: publishAt ? new Date(publishAt).toISOString() : undefined,
          })}
        >
          Guardar
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

// ── Main Section ──────────────────────────────────────────────────────────────
interface Props {
  appId:   string;
  updates: Update[];
}

export function UpdatesSection({ appId, updates: initial }: Props) {
  const router = useRouter();
  const [isPending, start] = useTransition();
  const [updates, setUpdates] = useState(initial);
  const [adding,      setAdding]      = useState(false);
  const [editing,     setEditing]     = useState<Update | null>(null);
  const [deleteId,    setDeleteId]    = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function refresh() { router.refresh(); }

  function handleSave(data: UpdateInput) {
    setError(null);
    start(async () => {
      const r = editing
        ? await updateAppUpdate(editing.id, appId, data)
        : await createAppUpdate(appId, { ...data, sortOrder: updates.length });
      if (r.success) { setAdding(false); setEditing(null); refresh(); }
      else setError(r.error ?? "Erro.");
    });
  }

  function handleDelete(id: string) {
    start(async () => {
      const r = await deleteAppUpdate(id, appId);
      if (r.success) { setDeleteId(null); refresh(); }
      else setError(r.error ?? "Erro.");
    });
  }

  const now = new Date();

  return (
    <div className="rounded-xl bg-surface-raised border border-border-subtle p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-content-primary">Atualizações</p>
          <p className="text-xs text-content-muted">Posts do admin — aparecem no feed do app</p>
        </div>
        {!adding && !editing && (
          <Button size="sm" variant="outlined" leftIcon={<Plus size={12} />} onClick={() => setAdding(true)}>
            Adicionar
          </Button>
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      {adding && (
        <UpdateForm sortOrder={updates.length} loading={isPending} onSave={handleSave} onCancel={() => setAdding(false)} />
      )}
      {editing && (
        <UpdateForm initial={editing} sortOrder={editing.sortOrder} loading={isPending} onSave={handleSave} onCancel={() => setEditing(null)} />
      )}

      {updates.length === 0 && !adding ? (
        <div className="border-2 border-dashed border-border-default rounded-xl p-8 text-center">
          <Rss size={24} className="text-content-muted mx-auto mb-2" />
          <p className="text-xs text-content-muted">Nenhuma atualização. Crie posts para aparecerem no feed do app.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {updates.map((u) => {
            const scheduled = new Date(u.publishAt) > now;
            return (
              <div key={u.id} className="flex items-start gap-3 p-3 rounded-lg bg-surface-elevated border border-border-subtle">
                {/* Thumbnail */}
                {u.imageUrl ? (
                  <div className="w-20 h-12 rounded bg-surface-overlay overflow-hidden shrink-0">
                    <img src={u.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-12 rounded bg-surface-overlay shrink-0 flex items-center justify-center">
                    <Rss size={14} className="text-content-muted" />
                  </div>
                )}

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold text-content-primary line-clamp-1">{u.title}</p>
                  {u.body && <p className="text-[10px] text-content-muted line-clamp-1">{u.body}</p>}
                  <div className="flex items-center gap-2 flex-wrap">
                    {u.linkUrl && (
                      <span className="flex items-center gap-0.5 text-[10px] text-primary">
                        <ExternalLink size={9} /> Link
                      </span>
                    )}
                    {scheduled && (
                      <span className="flex items-center gap-0.5 text-[10px] text-warning">
                        <Calendar size={9} /> Agendado
                      </span>
                    )}
                    <span className={`flex items-center gap-0.5 text-[10px] ${u.isActive ? "text-success" : "text-content-muted"}`}>
                      {u.isActive ? <Eye size={9} /> : <EyeOff size={9} />}
                      {u.isActive ? "Ativo" : "Inativo"}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => { setEditing(u); setAdding(false); }}
                    className="p-1.5 rounded text-content-muted hover:text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  {deleteId === u.id ? (
                    <div className="flex gap-1">
                      <button onClick={() => handleDelete(u.id)}
                        className="px-2 py-1 rounded text-xs bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
                        Sim
                      </button>
                      <button onClick={() => setDeleteId(null)}
                        className="px-2 py-1 rounded text-xs text-content-muted hover:bg-surface-hover transition-colors">
                        Não
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteId(u.id)}
                      className="p-1.5 rounded text-content-muted hover:text-danger hover:bg-danger/10 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
