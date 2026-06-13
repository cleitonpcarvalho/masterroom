"use client";

import { useState, useTransition } from "react";
import { Check, X, Users, Image as ImageIcon } from "lucide-react";
import { approveCommunityPost, rejectCommunityPost } from "@/actions/admin/community.actions";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import type { CommunityPostItem } from "@/actions/admin/community.actions";

type Tab = "PENDING" | "APPROVED" | "REJECTED";

interface Props {
  pending:  CommunityPostItem[];
  approved: CommunityPostItem[];
  rejected: CommunityPostItem[];
}

function PostCard({ post }: { post: CommunityPostItem }) {
  const [isPending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const studentName = post.student.profile
    ? `${post.student.profile.firstName} ${post.student.profile.lastName}`.trim()
    : "Aluno";

  const images = [post.image1Url, post.image2Url].filter(Boolean) as string[];

  function handleApprove() {
    startTransition(async () => {
      const r = await approveCommunityPost(post.id);
      if (r.success) window.location.reload();
      else setMsg(r.error);
    });
  }

  function handleReject() {
    if (!confirm("Rejeitar esta publicação?")) return;
    startTransition(async () => {
      const r = await rejectCommunityPost(post.id);
      if (r.success) window.location.reload();
      else setMsg(r.error);
    });
  }

  const statusVariant = post.status === "PENDING" ? "warning" : post.status === "APPROVED" ? "success" : "danger";
  const statusLabel   = post.status === "PENDING" ? "Pendente" : post.status === "APPROVED" ? "Aprovado" : "Rejeitado";

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-raised overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <Avatar src={post.student.avatar?.url ?? null} name={studentName} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-medium text-content-primary">{studentName}</span>
            <Badge variant={statusVariant} size="sm">{statusLabel}</Badge>
            <span className="text-xs text-content-muted ml-auto">
              {new Date(post.createdAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
          <p className="text-xs text-content-muted mb-2">App: <span className="font-medium">{post.app.name}</span></p>
          <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">{post.body}</p>

          {/* Images */}
          {images.length > 0 && (
            <div className="mt-3 flex gap-2">
              {images.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setExpanded(expanded === url ? null : url)}
                  className="relative w-16 h-16 rounded-lg overflow-hidden border border-border-subtle bg-surface-interactive hover:opacity-90 transition-opacity"
                >
                  <img src={url} alt={`Imagem ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
              <div className="flex items-center gap-1 text-xs text-content-muted">
                <ImageIcon size={12} />
                {images.length} foto{images.length > 1 ? "s" : ""}
              </div>
            </div>
          )}

          {/* Expanded image */}
          {expanded && (
            <div className="mt-3">
              <img src={expanded} alt="Foto expandida" className="max-w-xs rounded-lg border border-border-subtle" />
            </div>
          )}
        </div>
      </div>

      {post.status === "PENDING" && (
        <div className="px-4 pb-4 flex items-center gap-2">
          <button
            onClick={handleApprove}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-success text-xs font-medium hover:bg-success/20 transition-colors disabled:opacity-50"
          >
            <Check size={12} /> Aprovar
          </button>
          <button
            onClick={handleReject}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs font-medium hover:bg-danger/20 transition-colors disabled:opacity-50 ml-auto"
          >
            <X size={12} /> Rejeitar
          </button>
        </div>
      )}

      {msg && <p className="px-4 pb-3 text-xs text-danger">{msg}</p>}
    </div>
  );
}

export function CommunityModerationList({ pending, approved, rejected }: Props) {
  const [tab, setTab] = useState<Tab>("PENDING");

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "PENDING",  label: "Pendentes",  count: pending.length  },
    { key: "APPROVED", label: "Aprovados",  count: approved.length },
    { key: "REJECTED", label: "Rejeitados", count: rejected.length },
  ];

  const list = tab === "PENDING" ? pending : tab === "APPROVED" ? approved : rejected;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-border-subtle pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              tab === t.key
                ? "text-primary border-b-2 border-primary"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-content-muted">
          <Users size={32} />
          <p className="text-sm">Nenhuma publicação {tab === "PENDING" ? "pendente" : tab === "APPROVED" ? "aprovada" : "rejeitada"}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
