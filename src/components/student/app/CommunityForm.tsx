"use client";

import { useState, useRef, useTransition } from "react";
import { ImagePlus, X, Send, CheckCircle } from "lucide-react";
import { createCommunityPost } from "@/actions/student/community.actions";

/** Canvas-based compress: max 900px on longest side, JPEG 0.82 */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Erro ao ler a imagem."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Arquivo inválido."));
      img.onload = () => {
        const MAX = 900;
        let { width, height } = img;
        if (width > height) {
          if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
        } else {
          if (height > MAX) { width = Math.round(width * MAX / height); height = MAX; }
        }
        const canvas = document.createElement("canvas");
        canvas.width  = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = e.target!.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface Props {
  appId: string;
}

export function CommunityForm({ appId }: Props) {
  const [body, setBody]     = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [error, setError]   = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setError(null);

    const available = 2 - images.length;
    const toProcess = files.slice(0, available);

    for (const file of toProcess) {
      if (file.size > 10 * 1024 * 1024) {
        setError("Imagem muito grande. Máximo 10 MB.");
        return;
      }
      try {
        const compressed = await compressImage(file);
        setImages((prev) => [...prev, compressed].slice(0, 2));
      } catch {
        setError("Erro ao processar a imagem.");
      }
    }

    // Reset input so same file can be re-selected
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeImage(idx: number) {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!body.trim()) { setError("Escreva algo antes de publicar."); return; }

    startTransition(async () => {
      const r = await createCommunityPost({
        appId,
        body:      body.trim(),
        image1Url: images[0],
        image2Url: images[1],
      });
      if (r.success) {
        setSuccess(true);
        setBody("");
        setImages([]);
      } else {
        setError(r.error);
      }
    });
  }

  if (success) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
          <CheckCircle size={28} className="text-success" />
        </div>
        <p className="text-sm font-semibold text-content-primary">Publicação enviada!</p>
        <p className="text-xs text-content-muted max-w-[240px]">
          A sua publicação está a aguardar aprovação. Aparecerá na comunidade depois de aprovada.
        </p>
        <button
          onClick={() => setSuccess(false)}
          className="mt-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Nova publicação
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4">
      {/* Text area */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-content-secondary">
          O que quer partilhar?
        </label>
        <textarea
          rows={5}
          maxLength={1000}
          placeholder="Escreva a sua mensagem..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={isPending}
          className="w-full rounded-xl bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none disabled:opacity-50"
        />
        <p className="text-right text-xs text-content-muted">{body.length}/1000</p>
      </div>

      {/* Image previews */}
      {images.length > 0 && (
        <div className="flex gap-3">
          {images.map((url, i) => (
            <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-border-subtle">
              <img src={url} alt={`Foto ${i + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add photo button */}
      {images.length < 2 && (
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleImageSelect}
            disabled={isPending}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-border-default text-content-muted text-sm hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
          >
            <ImagePlus size={16} />
            Adicionar foto {images.length > 0 ? `(${2 - images.length} restante)` : "(até 2 fotos)"}
          </button>
        </div>
      )}

      {error && <p className="text-xs text-danger">{error}</p>}

      {/* Submit */}
      <button
        type="submit"
        disabled={isPending || !body.trim()}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        <Send size={14} />
        {isPending ? "A enviar..." : "Publicar na Comunidade"}
      </button>

      <p className="text-xs text-content-muted text-center">
        As publicações são revistas antes de aparecerem na comunidade.
      </p>
    </form>
  );
}
