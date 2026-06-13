"use client";

import { useState } from "react";
import { Download, FileText, Play, Loader2 } from "lucide-react";

// AppPlayer header (h-14 = 56px) + bottom nav (h-16 = 64px)
const APP_CHROME_PX  = 120;
// Title bar height
const PDF_TITLE_PX   = 52;
// Total offset for PDF-only view
const PDF_ONLY_OFFSET = APP_CHROME_PX + PDF_TITLE_PX; // 172px

/**
 * Envolve o URL do PDF no Google Docs Viewer.
 * O Docs Viewer sempre escala o PDF para caber na largura do iframe,
 * independente do tamanho original do documento — resolve o problema
 * de PDFs muito largos no mobile.
 */
function pdfViewerUrl(rawUrl: string): string {
  return `https://docs.google.com/viewer?url=${encodeURIComponent(rawUrl)}&embedded=true`;
}

/** Convert Vimeo / YouTube share URLs to embed URLs */
function toEmbedUrl(url: string): string {
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo)
    return `https://player.vimeo.com/video/${vimeo[1]}?autoplay=0&color=7c3aed&byline=0&portrait=0`;

  const yt = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/
  );
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;

  return url;
}

/** Componente de loading enquanto o Google Docs Viewer carrega */
function PdfLoader() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface-elevated text-content-muted">
      <Loader2 size={24} className="animate-spin text-primary" />
      <p className="text-xs">A carregar PDF…</p>
    </div>
  );
}

/** iframe do PDF com spinner de loading */
function PdfIframe({ src, title, height }: { src: string; title: string; height: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative w-full overflow-hidden" style={{ height }}>
      {!loaded && <PdfLoader />}
      <iframe
        key={src}
        src={src}
        title={title}
        onLoad={() => setLoaded(true)}
        className="border-0"
        style={{ display: "block", width: "100%", height: "100%" }}
        allow="autoplay"
      />
    </div>
  );
}

type Card = {
  id:               string;
  title:            string;
  description:      string | null;
  imageUrl:         string;
  videoUrl:         string | null;
  videoTitle:       string | null;
  videoDescription: string | null;
  pdfUrl:           string | null;
};

interface Props { card: Card }

export function AppCardViewer({ card }: Props) {
  const hasVideo = !!card.videoUrl;
  const hasPdf   = !!card.pdfUrl;
  const embedUrl = hasVideo ? toEmbedUrl(card.videoUrl!) : null;

  /* ── Só PDF ─────────────────────────────────────────────────────── */
  if (!hasVideo && hasPdf) {
    return (
      <div className="flex flex-col w-full">
        {/* Barra de título + botão Baixar */}
        <div
          className="px-4 border-b border-border-subtle flex items-center justify-between gap-2"
          style={{ height: `${PDF_TITLE_PX}px` }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={14} className="text-primary shrink-0" />
            <p className="text-sm font-bold text-content-primary line-clamp-1">
              {card.title}
            </p>
          </div>
          <a
            href={card.pdfUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary/90 active:scale-95 transition-all"
          >
            <Download size={12} />
            Baixar
          </a>
        </div>

        {/* PDF via Google Docs Viewer — sempre escala para caber na largura */}
        <PdfIframe
          src={pdfViewerUrl(card.pdfUrl!)}
          title={card.title}
          height={`calc(100dvh - ${PDF_ONLY_OFFSET}px)`}
        />
      </div>
    );
  }

  /* ── Vídeo (com ou sem PDF abaixo) ──────────────────────────────── */
  return (
    <div className="flex flex-col w-full">
      {/* Player de vídeo */}
      {hasVideo && embedUrl && (
        <div className="w-full aspect-video bg-black shrink-0">
          <iframe
            src={embedUrl}
            title={card.videoTitle ?? card.title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      )}

      {/* Título + descrição */}
      <div className="px-4 py-3 border-b border-border-subtle shrink-0">
        <h1 className="text-sm font-bold text-content-primary leading-snug">
          {card.videoTitle ?? card.title}
        </h1>
        {(card.videoDescription ?? card.description) && (
          <p className="text-xs text-content-muted mt-1 leading-relaxed">
            {card.videoDescription ?? card.description}
          </p>
        )}
      </div>

      {/* PDF abaixo do vídeo */}
      {hasPdf && (
        <>
          <div className="px-4 py-2.5 flex items-center justify-between shrink-0 border-b border-border-subtle">
            <div className="flex items-center gap-2 text-sm font-semibold text-content-primary">
              <FileText size={14} className="text-primary" />
              Material PDF
            </div>
            <a
              href={card.pdfUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary/90 active:scale-95 transition-all"
            >
              <Download size={12} />
              Baixar
            </a>
          </div>
          <PdfIframe
            src={pdfViewerUrl(card.pdfUrl!)}
            title="PDF"
            height="60dvh"
          />
        </>
      )}

      {/* Empty state */}
      {!hasVideo && !hasPdf && (
        <div className="flex flex-col items-center justify-center gap-3 p-8 text-center text-content-muted">
          <Play size={28} />
          <p className="text-sm">Conteúdo em breve.</p>
        </div>
      )}
    </div>
  );
}
