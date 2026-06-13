"use client";

import { Image as ImageIcon } from "lucide-react";
import { useState } from "react";

type Post = {
  id:        string;
  body:      string;
  image1Url: string | null;
  image2Url: string | null;
  createdAt: Date;
  isOwn:     boolean;
  student: {
    name:      string;
    avatarUrl: string | null;
  };
};

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("pt-BR", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function Avatar({ name, src }: { name: string; src: string | null }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <img src={src} alt={name}
        className="w-9 h-9 rounded-full object-cover shrink-0 border-2 border-border-subtle" />
    );
  }
  return (
    <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center shrink-0 border-2 border-border-subtle">
      <span className="text-[11px] font-bold text-primary">{initials}</span>
    </div>
  );
}

function PostCard({ post }: { post: Post }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const images = [post.image1Url, post.image2Url].filter(Boolean) as string[];

  return (
    <div className={`rounded-2xl border bg-surface-raised overflow-hidden ${
      post.isOwn ? "border-primary/30" : "border-border-subtle"
    }`}>
      {/* Header */}
      <div className="flex items-start gap-3 px-4 pt-4 pb-3">
        <Avatar name={post.student.name} src={post.student.avatarUrl} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-content-primary">
              {post.student.name}
            </p>
            {post.isOwn && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                Eu
              </span>
            )}
          </div>
          <p className="text-[10px] text-content-muted mt-0.5">
            {formatDate(post.createdAt)}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 pb-3">
        <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">
          {post.body}
        </p>
      </div>

      {/* Images */}
      {images.length > 0 && (
        <div className={`px-4 pb-4 grid gap-2 ${images.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
          {images.map((url, i) => (
            <button
              key={i}
              onClick={() => setExpanded(expanded === url ? null : url)}
              className="relative rounded-xl overflow-hidden bg-surface-overlay aspect-square"
            >
              <img src={url} alt={`Foto ${i + 1}`}
                className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
            </button>
          ))}
        </div>
      )}

      {/* Expanded image */}
      {expanded && (
        <div className="px-4 pb-4">
          <img src={expanded} alt="Foto expandida"
            className="w-full rounded-xl border border-border-subtle" />
        </div>
      )}
    </div>
  );
}

interface Props {
  posts: Post[];
}

export function CommunityFeed({ posts }: Props) {
  if (posts.length === 0) return null;

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-content-muted uppercase tracking-wide px-4">
        {posts.length} publicação{posts.length !== 1 ? "ões" : ""}
      </p>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
