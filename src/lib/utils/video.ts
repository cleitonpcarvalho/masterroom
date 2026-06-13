export type VideoType = "youtube" | "vimeo" | null;

export interface ParsedVideo {
  type:     VideoType;
  embedUrl: string | null;
  videoId:  string | null;
}

export function parseVideoUrl(url: string | null | undefined): ParsedVideo {
  if (!url) return { type: null, embedUrl: null, videoId: null };

  // YouTube — watch, short, shorts
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([^&\s?/]+)/
  );
  if (ytMatch?.[1]) {
    const id = ytMatch[1];
    return {
      type:     "youtube",
      videoId:  id,
      embedUrl: `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1`,
    };
  }

  // Vimeo — public:   vimeo.com/123456789
  //          unlisted: vimeo.com/123456789/a76cc8fbb6  (privacy hash required in embed)
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)(?:\/([a-f0-9]+))?/i);
  if (vimeoMatch?.[1]) {
    const id     = vimeoMatch[1];
    const hash   = vimeoMatch[2] ?? null;
    const params = new URLSearchParams({
      title:    "0",
      byline:   "0",
      portrait: "0",
      color:    "8B5CF6",
      download: "0",   // desactiva botão de download no player
      pip:      "0",   // desactiva picture-in-picture
      dnt:      "1",   // do not track
    });
    if (hash) params.set("h", hash);
    return {
      type:     "vimeo",
      videoId:  id,
      embedUrl: `https://player.vimeo.com/video/${id}?${params.toString()}`,
    };
  }

  return { type: null, embedUrl: null, videoId: null };
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, "0")}min`;
  if (m > 0) return `${m}min ${s.toString().padStart(2, "0")}s`;
  return `${s}s`;
}
