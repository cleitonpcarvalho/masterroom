"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft, Save, Plus, Trash2, ImageIcon,
  ExternalLink, LayoutGrid, Smartphone, GripVertical,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";
import {
  updateApp, createBanner, updateBanner, deleteBanner,
  createCard, updateCard, deleteCard, reorderCards,
} from "@/actions/admin/app.actions";
import { UpdatesSection } from "./UpdatesSection";

type Banner = { id: string; imageUrl: string; linkUrl?: string | null; sortOrder: number; isActive: boolean };
type Card   = { id: string; imageUrl: string; title: string; description?: string | null; destType?: string | null; destId?: string | null; videoUrl?: string | null; videoTitle?: string | null; videoDescription?: string | null; pdfUrl?: string | null; sortOrder: number; isActive: boolean };
type App    = {
  id: string; name: string; slug: string; description?: string | null; imageUrl?: string | null;
  fieldId?: string | null; level: number; checkoutUrl?: string | null; stripePriceId?: string | null;
  sortOrder: number; isPublished: boolean; isActive: boolean;
  banners: Banner[]; cards: Card[];
};
type FieldOption = { id: string; name: string };
type Update = { id: string; title: string; body: string | null; imageUrl: string | null; linkUrl: string | null; isActive: boolean; sortOrder: number; publishAt: Date };
type DestOptions = {
  courses: { id: string; title: string }[];
  modules: { id: string; title: string; course: { title: string } }[];
  lessons: { id: string; title: string; module: { title: string; course: { title: string } } }[];
};

const DEST_TYPES = [
  { value: "COURSE",  label: "Curso" },
  { value: "MODULE",  label: "Módulo" },
  { value: "LESSON",  label: "Aula" },
];

// ── Banner Form ──────────────────────────────────────────────────────────────
function BannerForm({
  initial, onSave, onCancel, loading,
}: {
  initial?: Partial<Banner>;
  onSave: (data: { imageUrl: string; linkUrl?: string }) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [linkUrl,  setLinkUrl]  = useState(initial?.linkUrl  ?? "");

  return (
    <div className="p-4 rounded-xl bg-surface-elevated border border-border-default space-y-3">
      <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide">
        {initial?.id ? "Editar Banner" : "Novo Banner"}
      </p>

      <div className="space-y-2">
        <label className="text-xs text-content-secondary">URL da imagem (Cloudflare — 16:9)</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://pub-xxx.r2.dev/banner.jpg"
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
        {imageUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-surface-overlay border border-border-subtle">
            <img src={imageUrl} alt="preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-xs text-content-secondary">Link ao clicar (opcional)</label>
        <input
          value={linkUrl}
          onChange={(e) => setLinkUrl(e.target.value)}
          placeholder="https://..."
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
      </div>

      <div className="flex gap-2 pt-1">
        <Button size="sm" loading={loading} onClick={() => onSave({ imageUrl, linkUrl: linkUrl || undefined })}>
          Guardar
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

// ── Card Form ────────────────────────────────────────────────────────────────
function CardForm({
  initial, onSave, onCancel, loading,
}: {
  initial?: Partial<Card>;
  onSave: (data: {
    imageUrl: string; title: string; description?: string;
    videoUrl?: string; videoTitle?: string; videoDescription?: string; pdfUrl?: string;
  }) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [imageUrl,          setImageUrl]          = useState(initial?.imageUrl          ?? "");
  const [title,             setTitle]             = useState(initial?.title             ?? "");
  const [description,       setDescription]       = useState(initial?.description       ?? "");
  const [videoUrl,          setVideoUrl]          = useState(initial?.videoUrl          ?? "");
  const [videoTitle,        setVideoTitle]        = useState(initial?.videoTitle        ?? "");
  const [videoDescription,  setVideoDescription]  = useState(initial?.videoDescription  ?? "");
  const [pdfUrl,            setPdfUrl]            = useState(initial?.pdfUrl            ?? "");

  return (
    <div className="p-4 rounded-xl bg-surface-elevated border border-border-default space-y-4">
      <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide">
        {initial?.id ? "Editar Card" : "Novo Card"}
      </p>

      {/* Cover image */}
      <div className="space-y-2">
        <label className="text-xs text-content-secondary">URL da capa (Cloudflare — 1:1 · 1080×1080px)</label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://pub-xxx.r2.dev/card.jpg"
          className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
        />
        {imageUrl && (
          <div className="w-24 aspect-square rounded-lg overflow-hidden bg-surface-overlay border border-border-subtle">
            <img src={imageUrl} alt="preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
          </div>
        )}
      </div>

      {/* Card title + description */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs text-content-secondary">Título do card</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nome da aula"
            className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-content-secondary">Descrição do card (opcional)</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Breve descrição"
            className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-border-subtle pt-3">
        <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide mb-3">
          Conteúdo da Aula
        </p>

        {/* Video */}
        <div className="space-y-3 mb-4">
          <div className="space-y-1.5">
            <label className="text-xs text-content-secondary">URL do vídeo — Vimeo ou YouTube (opcional)</label>
            <input
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://vimeo.com/123456789 ou https://youtu.be/xxx"
              className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
            />
          </div>
          {videoUrl && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Título do vídeo (opcional)</label>
                <input
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Ex: Aula 1 — Introdução"
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Descrição do vídeo (opcional)</label>
                <input
                  value={videoDescription}
                  onChange={(e) => setVideoDescription(e.target.value)}
                  placeholder="Breve descrição"
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          )}
        </div>

        {/* PDF */}
        <div className="space-y-1.5">
          <label className="text-xs text-content-secondary">URL do PDF — Cloudflare (opcional)</label>
          <input
            value={pdfUrl}
            onChange={(e) => setPdfUrl(e.target.value)}
            placeholder="https://pub-xxx.r2.dev/aula.pdf"
            className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
          />
          <p className="text-[10px] text-content-muted">
            {videoUrl
              ? "PDF aparecerá abaixo do vídeo com opção de download."
              : "Sem vídeo → aluno verá só o PDF com opção de download."}
          </p>
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <Button size="sm" loading={loading} onClick={() => onSave({
          imageUrl,
          title,
          description:      description      || undefined,
          videoUrl:         videoUrl         || undefined,
          videoTitle:       videoTitle        || undefined,
          videoDescription: videoDescription || undefined,
          pdfUrl:           pdfUrl           || undefined,
        })}>
          Guardar
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}

// ── Cards Section with drag-and-drop ─────────────────────────────────────────
function CardsSection({
  appId, cards, addCard, editCard, deleteCardId, isPending,
  onAddOpen, onAddCancel, onEditOpen, onEditCancel, onSave,
  onDelete, onDeleteRequest, onDeleteCancel, onReorder,
}: {
  appId:          string;
  cards:          Card[];
  addCard:        boolean;
  editCard:       Card | null;
  deleteCardId:   string | null;
  isPending:      boolean;
  onAddOpen:      () => void;
  onAddCancel:    () => void;
  onEditOpen:     (c: Card) => void;
  onEditCancel:   () => void;
  onSave:         (data: { imageUrl: string; title: string; description?: string; videoUrl?: string; videoTitle?: string; videoDescription?: string; pdfUrl?: string }) => void;
  onDelete:       (id: string) => void;
  onDeleteRequest:(id: string | null) => void;
  onDeleteCancel: () => void;
  onReorder:      (ids: string[]) => void;
}) {
  const [ordered, setOrdered] = useState<Card[]>(cards);
  const [dragId,  setDragId]  = useState<string | null>(null);
  const [overId,  setOverId]  = useState<string | null>(null);

  // Sync when parent refreshes
  useState(() => { setOrdered(cards); });

  function handleDragStart(id: string) { setDragId(id); }
  function handleDragOver(e: React.DragEvent, id: string) {
    e.preventDefault();
    setOverId(id);
  }
  function handleDrop(e: React.DragEvent, targetId: string) {
    e.preventDefault();
    if (!dragId || dragId === targetId) { setDragId(null); setOverId(null); return; }
    const from = ordered.findIndex((c) => c.id === dragId);
    const to   = ordered.findIndex((c) => c.id === targetId);
    const next = [...ordered];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setOrdered(next);
    setDragId(null);
    setOverId(null);
    onReorder(next.map((c) => c.id));
  }
  function handleDragEnd() { setDragId(null); setOverId(null); }

  return (
    <div className="rounded-xl bg-surface-raised border border-border-subtle p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-content-primary">Cards (Home)</p>
          <p className="text-xs text-content-muted">Formato 1:1 · 1080×1080px — arraste para reordenar</p>
        </div>
        {!addCard && !editCard && (
          <Button size="sm" variant="outlined" leftIcon={<Plus size={12} />} onClick={onAddOpen}>
            Adicionar
          </Button>
        )}
      </div>

      {addCard && <CardForm loading={isPending} onSave={onSave} onCancel={onAddCancel} />}
      {editCard && <CardForm initial={editCard} loading={isPending} onSave={onSave} onCancel={onEditCancel} />}

      {ordered.length === 0 && !addCard ? (
        <div className="border-2 border-dashed border-border-default rounded-xl p-8 text-center">
          <LayoutGrid size={24} className="text-content-muted mx-auto mb-2" />
          <p className="text-xs text-content-muted">Nenhum card. Adicione conteúdo quadrado (1:1) do Cloudflare.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ordered.map((c) => (
            <div
              key={c.id}
              draggable
              onDragStart={() => handleDragStart(c.id)}
              onDragOver={(e) => handleDragOver(e, c.id)}
              onDrop={(e) => handleDrop(e, c.id)}
              onDragEnd={handleDragEnd}
              className={`rounded-lg bg-surface-elevated border overflow-hidden group cursor-grab active:cursor-grabbing transition-all ${
                overId === c.id && dragId !== c.id
                  ? "border-primary scale-105 shadow-glow-sm"
                  : dragId === c.id
                  ? "border-border-subtle opacity-50"
                  : "border-border-subtle"
              }`}
            >
              <div className="aspect-square bg-surface-overlay overflow-hidden relative">
                {c.imageUrl ? (
                  <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <LayoutGrid size={20} className="text-content-muted" />
                  </div>
                )}
                {/* Drag handle indicator */}
                <div className="absolute top-1 left-1 opacity-0 group-hover:opacity-80 transition-opacity">
                  <div className="w-5 h-5 rounded bg-black/50 flex items-center justify-center">
                    <GripVertical size={10} className="text-white" />
                  </div>
                </div>
              </div>
              <div className="p-2 space-y-1">
                <p className="text-[11px] font-semibold text-content-primary line-clamp-1">{c.title}</p>
                <div className="flex gap-1 pt-1">
                  <button onClick={() => onEditOpen(c)}
                    className="flex-1 py-1 rounded text-[10px] text-content-muted hover:text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-0.5">
                    <Pencil size={10} /> Editar
                  </button>
                  {deleteCardId === c.id ? (
                    <div className="flex gap-0.5">
                      <button onClick={() => onDelete(c.id)}
                        className="px-1.5 py-1 rounded text-[10px] bg-danger/10 text-danger">Sim</button>
                      <button onClick={onDeleteCancel}
                        className="px-1.5 py-1 rounded text-[10px] text-content-muted">Não</button>
                    </div>
                  ) : (
                    <button onClick={() => onDeleteRequest(c.id)}
                      className="p-1 rounded text-content-muted hover:text-danger hover:bg-danger/10 transition-colors">
                      <Trash2 size={10} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Editor ──────────────────────────────────────────────────────────────
export function AppEditor({ app, destOptions, updates, fields }: { app: App; destOptions: DestOptions; updates: Update[]; fields: FieldOption[] }) {
  const router = useRouter();
  const { toasts, show, remove } = useToast();
  const [isPending, start] = useTransition();

  // Basic info
  const [name,          setName]          = useState(app.name);
  const [description,   setDescription]   = useState(app.description   ?? "");
  const [imageUrl,      setImageUrl]      = useState(app.imageUrl      ?? "");
  const [fieldId,       setFieldId]       = useState(app.fieldId       ?? "");
  const [level,         setLevel]         = useState(app.level         ?? 1);
  const [checkoutUrl,   setCheckoutUrl]   = useState(app.checkoutUrl   ?? "");
  const [stripePriceId, setStripePriceId] = useState(app.stripePriceId ?? "");
  const [sortOrder,     setSortOrder]     = useState(app.sortOrder     ?? 0);
  const [isPublished,   setIsPublished]   = useState(app.isPublished   ?? false);
  const [isActive,      setIsActive]      = useState(app.isActive);

  // Banner UI state
  const [addBanner,    setAddBanner]    = useState(false);
  const [editBanner,   setEditBanner]   = useState<Banner | null>(null);
  const [deleteBannerId, setDeleteBannerId] = useState<string | null>(null);

  // Card UI state
  const [addCard,    setAddCard]    = useState(false);
  const [editCard,   setEditCard]   = useState<Card | null>(null);
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null);

  function saveInfo() {
    start(async () => {
      const r = await updateApp(app.id, {
        name, description, imageUrl,
        fieldId:       fieldId       || null,
        level,
        checkoutUrl:   checkoutUrl   || null,
        stripePriceId: stripePriceId || null,
        sortOrder,
        isPublished,
        isActive,
      });
      if (r.success) { show("Guardado!", "success"); router.refresh(); }
      else           { show("Erro ao guardar.", "error"); }
    });
  }

  function handleSaveBanner(data: { imageUrl: string; linkUrl?: string }) {
    start(async () => {
      const r = editBanner
        ? await updateBanner(editBanner.id, app.id, data)
        : await createBanner(app.id, { ...data, sortOrder: app.banners.length });
      if (r.success) { show("Banner guardado!", "success"); setAddBanner(false); setEditBanner(null); router.refresh(); }
      else           { show(r.error ?? "Erro.", "error"); }
    });
  }

  function handleDeleteBanner(id: string) {
    start(async () => {
      const r = await deleteBanner(id, app.id);
      if (r.success) { show("Banner removido.", "success"); router.refresh(); }
      else           { show("Erro.", "error"); }
      setDeleteBannerId(null);
    });
  }

  function handleSaveCard(data: {
    imageUrl: string; title: string; description?: string;
    videoUrl?: string; videoTitle?: string; videoDescription?: string; pdfUrl?: string;
  }) {
    start(async () => {
      const r = editCard
        ? await updateCard(editCard.id, app.id, data)
        : await createCard(app.id, { ...data, sortOrder: app.cards.length });
      if (r.success) { show("Card guardado!", "success"); setAddCard(false); setEditCard(null); router.refresh(); }
      else           { show("Erro ao guardar card.", "error"); }
    });
  }

  function handleDeleteCard(id: string) {
    start(async () => {
      const r = await deleteCard(id, app.id);
      if (r.success) { show("Card removido.", "success"); router.refresh(); }
      else           { show("Erro.", "error"); }
      setDeleteCardId(null);
    });
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={remove} />

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => router.push("/admin/aplicativos")}
          className="p-2 rounded-lg text-content-muted hover:text-content-primary hover:bg-surface-elevated transition-colors">
          <ChevronLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-heading-md">{app.name}</h1>
          <p className="text-xs text-content-muted mt-0.5">slug: {app.slug}</p>
        </div>
        <a href={`/student/app/${app.id}`} target="_blank"
          className="flex items-center gap-1.5 text-xs text-content-muted hover:text-primary transition-colors">
          <ExternalLink size={13} /> Ver App
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: Basic info ─────────────────────────────────────── */}
        <div className="lg:col-span-1 space-y-4">
          <div className="rounded-xl bg-surface-raised border border-border-subtle p-4 space-y-4">
            <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide">Informações</p>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Nome</label>
                <input value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary focus:outline-none focus:border-primary" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Descrição</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                  rows={3} placeholder="Descrição opcional..."
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary resize-none" />
              </div>
              {/* Cover image — formato 9:16 (portrait / Reels) */}
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">
                  URL da capa — formato 9:16 · 1080×1920px (Reels / Stories)
                </label>
                <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://pub-xxx.r2.dev/..."
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary" />
                {imageUrl && (
                  /* Preview proporcional 9:16 */
                  <div className="relative mx-auto w-24 rounded-xl overflow-hidden bg-surface-overlay border border-border-subtle" style={{ aspectRatio: "9/16" }}>
                    <img src={imageUrl} alt="capa" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Campo + Nível */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label className="text-xs text-content-secondary">Campo *</label>
                  <select value={fieldId} onChange={(e) => setFieldId(e.target.value)}
                    className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary focus:outline-none focus:border-primary">
                    <option value="">— Nenhum —</option>
                    {fields.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-content-secondary">Nível (1–20)</label>
                  <input type="number" min={1} max={20} value={level}
                    onChange={(e) => setLevel(Number(e.target.value))}
                    className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary focus:outline-none focus:border-primary" />
                </div>
              </div>

              {/* Checkout URL */}
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">URL de Checkout / Vendas</label>
                <input value={checkoutUrl} onChange={(e) => setCheckoutUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary" />
              </div>

              {/* Stripe Price ID */}
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Stripe Price ID</label>
                <input value={stripePriceId} onChange={(e) => setStripePriceId(e.target.value)}
                  placeholder="price_xxxxxxxxxxxxxxxx"
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary" />
              </div>

              {/* Ordem */}
              <div className="space-y-1.5">
                <label className="text-xs text-content-secondary">Ordem</label>
                <input type="number" min={0} value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  className="w-full text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary focus:outline-none focus:border-primary" />
              </div>

              {/* Publicado + Ativo */}
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 rounded accent-primary" />
                  <span className="text-sm text-content-secondary">Publicado</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 rounded accent-primary" />
                  <span className="text-sm text-content-secondary">Ativo</span>
                </label>
              </div>
            </div>

            <Button size="sm" className="w-full" leftIcon={<Save size={13} />} loading={isPending} onClick={saveInfo}>
              Guardar informações
            </Button>
          </div>

          {/* Preview phone */}
          <div className="rounded-xl bg-surface-raised border border-border-subtle p-4">
            <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide mb-3">Preview</p>
            <div className="mx-auto w-28 h-48 rounded-2xl border-2 border-border-strong bg-surface-base flex items-center justify-center shadow-surface-lg">
              <div className="w-24 h-44 rounded-xl bg-surface-elevated flex flex-col overflow-hidden">
                {imageUrl ? (
                  <div className="h-16 bg-surface-overlay overflow-hidden">
                    <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-16 bg-surface-overlay flex items-center justify-center">
                    <Smartphone size={16} className="text-content-muted" />
                  </div>
                )}
                <div className="flex-1 p-1.5">
                  <p className="text-[8px] font-bold text-content-primary line-clamp-1">{name}</p>
                  <p className="text-[7px] text-content-muted mt-0.5 line-clamp-2">{description}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: Banners + Cards ────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Banners */}
          <div className="rounded-xl bg-surface-raised border border-border-subtle p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-content-primary">Banners (carrossel)</p>
                <p className="text-xs text-content-muted">Formato YouTube Thumbnail — 16:9 — até 10 banners</p>
              </div>
              {app.banners.length < 10 && !addBanner && !editBanner && (
                <Button size="sm" variant="outlined" leftIcon={<Plus size={12} />} onClick={() => setAddBanner(true)}>
                  Adicionar
                </Button>
              )}
            </div>

            {addBanner && (
              <BannerForm loading={isPending} onSave={handleSaveBanner} onCancel={() => setAddBanner(false)} />
            )}
            {editBanner && (
              <BannerForm initial={editBanner} loading={isPending} onSave={handleSaveBanner} onCancel={() => setEditBanner(null)} />
            )}

            {app.banners.length === 0 && !addBanner ? (
              <div className="border-2 border-dashed border-border-default rounded-xl p-8 text-center">
                <ImageIcon size={24} className="text-content-muted mx-auto mb-2" />
                <p className="text-xs text-content-muted">Nenhum banner. Adicione imagens 16:9 do Cloudflare.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {app.banners.map((b, i) => (
                  <div key={b.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface-elevated border border-border-subtle">
                    <div className="w-20 h-11 rounded bg-surface-overlay overflow-hidden shrink-0">
                      <img src={b.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-content-secondary truncate">{b.imageUrl}</p>
                      {b.linkUrl && <p className="text-[10px] text-content-muted truncate">{b.linkUrl}</p>}
                    </div>
                    <Badge variant={b.isActive ? "success" : "neutral"} size="sm">
                      {b.isActive ? "Ativo" : "Off"}
                    </Badge>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setEditBanner(b); setAddBanner(false); }}
                        className="p-1.5 rounded text-content-muted hover:text-primary hover:bg-primary/10 transition-colors">
                        <Pencil size={13} />
                      </button>
                      {deleteBannerId === b.id ? (
                        <div className="flex gap-1">
                          <button onClick={() => handleDeleteBanner(b.id)}
                            className="px-2 py-1 rounded text-xs bg-danger/10 text-danger hover:bg-danger/20 transition-colors">
                            Sim
                          </button>
                          <button onClick={() => setDeleteBannerId(null)}
                            className="px-2 py-1 rounded text-xs text-content-muted hover:bg-surface-hover transition-colors">
                            Não
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => setDeleteBannerId(b.id)}
                          className="p-1.5 rounded text-content-muted hover:text-danger hover:bg-danger/10 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Atualizações */}
          <UpdatesSection appId={app.id} updates={updates} />

          {/* Cards */}
          <CardsSection
            appId={app.id}
            cards={app.cards}
            addCard={addCard}
            editCard={editCard}
            deleteCardId={deleteCardId}
            isPending={isPending}
            onAddOpen={() => setAddCard(true)}
            onAddCancel={() => setAddCard(false)}
            onEditOpen={(c) => { setEditCard(c); setAddCard(false); }}
            onEditCancel={() => setEditCard(null)}
            onSave={handleSaveCard}
            onDelete={handleDeleteCard}
            onDeleteRequest={setDeleteCardId}
            onDeleteCancel={() => setDeleteCardId(null)}
            onReorder={(ids) => {
              start(async () => {
                await reorderCards(app.id, ids);
                router.refresh();
              });
            }}
          />
        </div>
      </div>
    </>
  );
}

// Need Pencil for inline import
function Pencil({ size, className }: { size: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>
    </svg>
  );
}
