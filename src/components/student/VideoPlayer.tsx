"use client";

import { parseVideoUrl } from "@/lib/utils/video";
import { FileText, Download, ExternalLink } from "lucide-react";

interface VideoPlayerProps {
  videoUrl: string | null | undefined;
  title?:   string;
}

export function VideoPlayer({ videoUrl, title }: VideoPlayerProps) {
  const parsed = parseVideoUrl(videoUrl);

  if (!parsed.embedUrl) {
    return (
      <div className="relative w-full aspect-video bg-surface-elevated rounded-xl flex flex-col items-center justify-center gap-3 border border-border-subtle">
        <div className="w-16 h-16 rounded-full bg-surface-overlay flex items-center justify-center">
          <FileText size={28} className="text-content-muted" />
        </div>
        <p className="text-sm text-content-muted">Sem vídeo disponível</p>
      </div>
    );
  }

  return (
    <div
      className="relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-surface-lg"
      onContextMenu={(e) => e.preventDefault()}
    >
      <iframe
        src={parsed.embedUrl}
        title={title ?? "Aula"}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope"
        allowFullScreen
        className="absolute inset-0 w-full h-full"
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-fullscreen"
      />
      {/* Camada transparente que bloqueia clique direito e arrastar o vídeo */}
      {parsed.type === "vimeo" && (
        <div
          className="absolute inset-0 z-10"
          style={{ pointerEvents: "none" }}
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
        />
      )}
    </div>
  );
}

// ── PDF Viewer ────────────────────────────────────────────────────────────────

interface PdfViewerProps {
  pdfUrl: string;
  name?:  string;
}

export function PdfViewer({ pdfUrl, name }: PdfViewerProps) {
  return (
    <div className="rounded-xl bg-surface-elevated border border-border-subtle p-5 flex items-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-danger/10 flex items-center justify-center shrink-0">
        <FileText size={20} className="text-danger" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-content-primary truncate">{name ?? "Material em PDF"}</p>
        <p className="text-xs text-content-muted mt-0.5">Documento PDF</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-overlay hover:bg-surface-hover text-xs font-medium text-content-secondary hover:text-content-primary transition-colors"
        >
          <ExternalLink size={12} /> Abrir
        </a>
        <a
          href={pdfUrl}
          download
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-medium transition-colors"
        >
          <Download size={12} /> Baixar
        </a>
      </div>
    </div>
  );
}
