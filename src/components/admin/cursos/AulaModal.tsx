"use client";

import { useEffect, useState, useTransition } from "react";
import { Plus, Trash2, ImageIcon } from "lucide-react";
import { FormModal } from "@/components/admin/shared/FormModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createAula, updateAula, addAulaFile, deleteAulaFile, type AulaData } from "@/actions/admin/aula.actions";

type Modulo = { id: string; title: string };
/** Full lesson record for edit mode (includes files list) */
type AulaEditData = {
  id: string; moduleId: string; title: string; description: string | null;
  videoUrl: string | null; thumbnailUrl: string | null; duration: number | null;
  isPublished: boolean; isFree: boolean; releaseAfterDays: number;
  files: Array<{ id: string; name: string; fileUrl: string; fileType: string | null }>;
};

interface AulaForm {
  moduleId:        string;
  title:           string;
  description:     string;
  youtubeUrl:      string;
  vimeoUrl:        string;
  thumbnailUrl:    string;
  durationMinutes:  string; // displayed as minutes field; combined with seconds on submit
  durationSeconds:  string; // 0–59
  isPublished:      boolean;
  isFree:           boolean;
  releaseAfterDays: string; // número de dias para liberar após acesso ao curso
}

type FileRecord = { id: string; name: string; fileUrl: string; fileType: string | null };

interface AulaModalProps {
  open:     boolean;
  onClose:  (result?: { success: boolean; message?: string; data?: AulaData; files?: FileRecord[] }) => void;
  moduleId: string;
  modulos:  Modulo[];
  aula?:    AulaEditData | null;
}

function emptyForm(moduleId: string, aula?: AulaEditData | null): AulaForm {
  const videoUrl   = aula?.videoUrl ?? "";
  const isYoutube  = videoUrl.includes("youtube") || videoUrl.includes("youtu.be");
  const totalSecs  = aula?.duration ?? 0;
  return {
    moduleId:        aula?.moduleId     ?? moduleId,
    title:           aula?.title        ?? "",
    description:     aula?.description  ?? "",
    youtubeUrl:      isYoutube ? videoUrl : "",
    vimeoUrl:        !isYoutube && videoUrl ? videoUrl : "",
    thumbnailUrl:    aula?.thumbnailUrl ?? "",
    durationMinutes:  totalSecs > 0 ? String(Math.floor(totalSecs / 60)) : "",
    durationSeconds:  totalSecs > 0 ? String(totalSecs % 60) : "",
    isPublished:      aula?.isPublished      ?? false,
    isFree:           aula?.isFree           ?? false,
    releaseAfterDays: aula?.releaseAfterDays != null ? String(aula.releaseAfterDays) : "0",
  };
}

export function AulaModal({ open, onClose, moduleId, modulos, aula }: AulaModalProps) {
  const isEdit = !!aula;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [form, setForm] = useState<AulaForm>(emptyForm(moduleId, aula));

  // File management — edit mode (saved files)
  const [files, setFiles]             = useState(aula?.files ?? []);
  // File management — create mode (staged, saved after lesson creation)
  const [stagedFiles, setStagedFiles] = useState<Array<{ name: string; fileUrl: string; fileType: string }>>([]);
  const [newFileName, setNewFileName] = useState("");
  const [newFileUrl, setNewFileUrl]   = useState("");
  const [newFileType, setNewFileType] = useState("");
  const [addingFile, setAddingFile]   = useState(false);

  useEffect(() => {
    setForm(emptyForm(moduleId, aula));
    setFiles(aula?.files ?? []);
    setStagedFiles([]);
    setServerError(null);
    setNewFileName(""); setNewFileUrl(""); setNewFileType("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aula, open]);

  function set<K extends keyof AulaForm>(key: K, value: AulaForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleAddFile() {
    if (!newFileName || !newFileUrl) return;

    if (isEdit) {
      // Edit mode: persist immediately
      setAddingFile(true);
      const result = await addAulaFile({
        lessonId:  aula!.id,
        name:      newFileName,
        fileUrl:   newFileUrl,
        fileType:  newFileType || null,
        sortOrder: files.length,
      });
      if (result.success) {
        setFiles((prev) => [
          ...prev,
          { id: result.data!.id, name: newFileName, fileUrl: newFileUrl, fileType: newFileType || null },
        ]);
        setNewFileName(""); setNewFileUrl(""); setNewFileType("");
      }
      setAddingFile(false);
    } else {
      // Create mode: stage locally, saved after lesson is created
      setStagedFiles((prev) => [
        ...prev,
        { name: newFileName, fileUrl: newFileUrl, fileType: newFileType },
      ]);
      setNewFileName(""); setNewFileUrl(""); setNewFileType("");
    }
  }

  async function handleDeleteFile(fileId: string) {
    await deleteAulaFile(fileId);
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.moduleId)                        { setServerError("Selecione um módulo.");                           return; }
    if (!form.title || form.title.length < 2)  { setServerError("Título deve ter pelo menos 2 caracteres.");       return; }
    setServerError(null);

    startTransition(async () => {
      const mins       = form.durationMinutes ? Number(form.durationMinutes) : 0;
      const secs       = form.durationSeconds ? Number(form.durationSeconds) : 0;
      const totalSecs  = mins * 60 + secs;

      const payload = {
        moduleId:         form.moduleId,
        title:            form.title,
        description:      form.description,
        youtubeUrl:       form.youtubeUrl,
        vimeoUrl:         form.vimeoUrl,
        thumbnailUrl:     form.thumbnailUrl || null,
        isPublished:      form.isPublished,
        isFree:           form.isFree,
        duration:         totalSecs > 0 ? totalSecs : undefined,
        sortOrder:        0,
        releaseAfterDays: Number(form.releaseAfterDays) || 0,
      };

      const result = isEdit
        ? await updateAula(aula!.id, payload)
        : await createAula(payload);

      if (!result.success) { setServerError(result.error); return; }

      // Save staged files after lesson creation
      if (!isEdit && stagedFiles.length > 0 && result.data) {
        const lessonId = result.data.id;
        await Promise.all(
          stagedFiles.map((f, i) =>
            addAulaFile({ lessonId, name: f.name, fileUrl: f.fileUrl, fileType: f.fileType || null, sortOrder: i })
          )
        );
      }

      // In edit mode, always pass current files so parent state stays in sync
      onClose({ success: true, message: result.message, data: result.data, files: isEdit ? files : undefined });
    });
  }

  return (
    <FormModal open={open} onClose={() => onClose(isEdit ? { success: false, files } : undefined)} title={isEdit ? "Editar Aula" : "Nova Aula"} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">Módulo *</label>
          <select
            className="w-full h-10 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
            value={form.moduleId}
            onChange={(e) => set("moduleId", e.target.value)}
          >
            {modulos.map((m) => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
        </div>

        <Input
          label="Título da Aula *"
          placeholder="Ex: Escalas maiores e menores"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
        />

        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">Descrição</label>
          <textarea
            rows={8}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-y"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="YouTube URL"
            placeholder="https://youtube.com/..."
            value={form.youtubeUrl}
            onChange={(e) => set("youtubeUrl", e.target.value)}
          />
          <Input
            label="Vimeo URL"
            placeholder="https://vimeo.com/..."
            value={form.vimeoUrl}
            onChange={(e) => set("vimeoUrl", e.target.value)}
          />
        </div>

        {/* ── Thumbnail ──────────────────────────────────────────────── */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-content-secondary block">
            Miniatura da Aula
            <span className="ml-1.5 font-normal text-content-muted">(recomendado para aulas sem vídeo)</span>
          </label>

          {/* 16:9 preview */}
          <div className="w-full aspect-video rounded-lg overflow-hidden border border-border-default bg-surface-elevated flex items-center justify-center relative">
            {form.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.thumbnailUrl}
                alt="Miniatura"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-content-muted">
                <ImageIcon size={32} className="opacity-30" />
                <span className="text-xs">Sem miniatura — cole a URL abaixo</span>
              </div>
            )}
          </div>

          <Input
            placeholder="https://pub-....r2.dev/miniatura-aula.jpg"
            value={form.thumbnailUrl}
            onChange={(e) => set("thumbnailUrl", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Duração (minutos)"
            type="number"
            min="0"
            placeholder="3"
            value={form.durationMinutes}
            onChange={(e) => set("durationMinutes", e.target.value)}
          />
          <Input
            label="Duração (segundos)"
            type="number"
            min="0"
            max="59"
            placeholder="30"
            value={form.durationSeconds}
            onChange={(e) => set("durationSeconds", e.target.value)}
          />
        </div>

        {/* ── Drip Content ─────────────────────────────────────────── */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-content-secondary block">
            Liberar após quantos dias do acesso ao curso?
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              max="3650"
              placeholder="0"
              value={form.releaseAfterDays}
              onChange={(e) => set("releaseAfterDays", e.target.value)}
              className="w-28 h-10 bg-surface-interactive border border-border-default rounded-lg text-sm text-content-primary px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
            />
            <span className="text-sm text-content-muted">
              {Number(form.releaseAfterDays) === 0
                ? "✅ Liberada imediatamente"
                : `🔒 Libera ${Number(form.releaseAfterDays)} dia${Number(form.releaseAfterDays) !== 1 ? "s" : ""} após o acesso ao curso`
              }
            </span>
          </div>
          <p className="text-[11px] text-content-muted">
            0 = imediata · 1 = amanhã · 365 = 1 ano · 730 = 2 anos · sem limite máximo
          </p>
        </div>

        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border-default accent-primary"
              checked={form.isPublished}
              onChange={(e) => set("isPublished", e.target.checked)}
            />
            <span className="text-sm text-content-secondary">Publicada</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border-default accent-primary"
              checked={form.isFree}
              onChange={(e) => set("isFree", e.target.checked)}
            />
            <span className="text-sm text-content-secondary">Aula gratuita</span>
          </label>
        </div>

        {/* Files section — always visible */}
        <div className="space-y-2 pt-2 border-t border-border-subtle">
          <p className="text-xs font-semibold text-content-secondary">Arquivos adicionais</p>

          {/* Edit mode: saved files (persisted in DB) */}
          {isEdit && files.map((file) => (
            <div
              key={file.id}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-elevated text-xs"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-content-primary truncate">{file.name}</p>
                <p className="text-content-muted truncate">{file.fileUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteFile(file.id)}
                className="p-1 rounded text-content-muted hover:text-danger transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {/* Create mode: staged files (saved after lesson is created) */}
          {!isEdit && stagedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-elevated text-xs"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-content-primary truncate">{file.name}</p>
                <p className="text-content-muted truncate">{file.fileUrl}</p>
              </div>
              <button
                type="button"
                onClick={() => setStagedFiles((prev) => prev.filter((_, i) => i !== idx))}
                className="p-1 rounded text-content-muted hover:text-danger transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          <div className="grid grid-cols-1 gap-2 pt-1">
            <div className="flex gap-2">
              <input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="Nome do arquivo"
                className="flex-1 h-8 bg-surface-interactive border border-border-default rounded-lg text-xs text-content-primary px-3 focus:outline-none focus:border-primary transition-all"
              />
              <input
                value={newFileType}
                onChange={(e) => setNewFileType(e.target.value)}
                placeholder="Tipo (PDF, ZIP...)"
                className="w-28 h-8 bg-surface-interactive border border-border-default rounded-lg text-xs text-content-primary px-3 focus:outline-none focus:border-primary transition-all"
              />
            </div>
            <div className="flex gap-2">
              <input
                value={newFileUrl}
                onChange={(e) => setNewFileUrl(e.target.value)}
                placeholder="URL do arquivo (Cloudflare)"
                className="flex-1 h-8 bg-surface-interactive border border-border-default rounded-lg text-xs text-content-primary px-3 focus:outline-none focus:border-primary transition-all"
              />
              <button
                type="button"
                onClick={handleAddFile}
                disabled={addingFile || !newFileName || !newFileUrl}
                className="px-3 h-8 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 disabled:opacity-50 transition-colors flex items-center gap-1"
              >
                <Plus size={12} /> Adicionar
              </button>
            </div>
          </div>
        </div>

        {serverError && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => onClose(isEdit ? { success: false, files } : undefined)}>Cancelar</Button>
          <Button size="sm" loading={isPending}>
            {isEdit ? "Salvar" : "Criar Aula"}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
