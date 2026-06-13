"use client";

import { Rss, ExternalLink } from "lucide-react";

type Update = {
  id:        string;
  title:     string;
  body:      string | null;
  imageUrl:  string | null;
  linkUrl:   string | null;
  publishAt: Date;
};

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day:   "numeric",
    month: "short",
    year:  "numeric",
  });
}

function UpdateCard({ update }: { update: Update }) {
  const Tag = update.linkUrl ? "a" : "div";
  const linkProps = update.linkUrl
    ? { href: update.linkUrl, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Tag
      {...linkProps}
      className={`block rounded-2xl overflow-hidden border border-border-subtle bg-surface-raised transition-all ${
        update.linkUrl ? "hover:border-primary/40 hover:shadow-md active:scale-[0.98] cursor-pointer" : ""
      }`}
    >
      {/* Image */}
      {update.imageUrl && (
        <div className="w-full aspect-video overflow-hidden bg-surface-overlay">
          <img
            src={update.imageUrl}
            alt={update.title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = "none"; }}
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-content-primary leading-snug flex-1">{update.title}</h3>
          {update.linkUrl && (
            <ExternalLink size={13} className="text-primary shrink-0 mt-0.5" />
          )}
        </div>

        {update.body && (
          <p className="text-xs text-content-secondary leading-relaxed line-clamp-3">{update.body}</p>
        )}

        <p className="text-[10px] text-content-muted">{formatDate(update.publishAt)}</p>
      </div>
    </Tag>
  );
}

interface Props {
  updates: Update[];
}

export function UpdatesFeed({ updates }: Props) {
  if (updates.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
          <Rss size={24} className="text-primary" />
        </div>
        <p className="text-sm font-medium text-content-primary">Sem atualizações</p>
        <p className="text-xs text-content-muted max-w-[240px]">
          As novidades e dicas do administrador aparecerão aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4">
      {updates.map((u) => (
        <UpdateCard key={u.id} update={u} />
      ))}
    </div>
  );
}
