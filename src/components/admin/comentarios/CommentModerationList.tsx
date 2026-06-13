"use client";

import { useState, useTransition } from "react";
import { Check, X, Reply, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { approveComment, rejectComment, replyComment } from "@/actions/admin/comment.actions";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";

type Comment = {
  id:         string;
  content:    string;
  status:     "PENDING" | "APPROVED" | "REJECTED";
  adminReply: string | null;
  createdAt:  Date;
  lesson:  { id: string; title: string; module: { course: { title: string } } };
  student: { profile: { firstName: string; lastName: string } | null };
};

interface Props {
  pending:  Comment[];
  approved: Comment[];
  rejected?: Comment[];
}

function CommentCard({ comment, onAction }: {
  comment:  Comment;
  onAction: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [showReply, setShowReply]    = useState(false);
  const [reply, setReply]            = useState(comment.adminReply ?? "");
  const [msg, setMsg]                = useState<string | null>(null);

  const studentName = comment.student.profile
    ? `${comment.student.profile.firstName} ${comment.student.profile.lastName}`.trim()
    : "Aluno";

  function handleApprove() {
    startTransition(async () => {
      const r = await approveComment(comment.id);
      if (r.success) onAction();
      else setMsg(r.error);
    });
  }

  function handleReject() {
    if (!confirm("Remover este comentário?")) return;
    startTransition(async () => {
      const r = await rejectComment(comment.id);
      if (r.success) onAction();
      else setMsg(r.error);
    });
  }

  function handleReply(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await replyComment({ id: comment.id, reply });
      if (r.success) { setMsg("Resposta enviada!"); onAction(); }
      else setMsg(r.error);
    });
  }

  return (
    <div className="rounded-xl border border-border-subtle bg-surface-raised overflow-hidden">
      {/* Header */}
      <div className="flex items-start gap-3 p-4">
        <Avatar src={null} name={studentName} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-medium text-content-primary">{studentName}</span>
            <Badge variant={comment.status === "PENDING" ? "warning" : "success"} size="sm">
              {comment.status === "PENDING" ? "Pendente" : "Aprovado"}
            </Badge>
            <span className="text-xs text-content-muted ml-auto">
              {new Date(comment.createdAt).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" })}
            </span>
          </div>
          <p className="text-xs text-content-muted mb-2">
            <span className="font-medium">{comment.lesson.module.course.title}</span> → {comment.lesson.title}
          </p>
          <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">{comment.content}</p>

          {/* Resposta existente */}
          {comment.adminReply && (
            <div className="mt-3 pl-3 border-l-2 border-primary/40">
              <p className="text-xs font-semibold text-primary mb-1">Sua resposta</p>
              <p className="text-sm text-content-secondary">{comment.adminReply}</p>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pb-4 flex items-center gap-2 flex-wrap">
        {comment.status === "PENDING" && (
          <button
            onClick={handleApprove}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-success text-xs font-medium hover:bg-success/20 transition-colors disabled:opacity-50"
          >
            <Check size={12} /> Aprovar
          </button>
        )}

        <button
          onClick={() => setShowReply((v) => !v)}
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-medium hover:bg-primary/20 transition-colors disabled:opacity-50"
        >
          <Reply size={12} />
          {comment.adminReply ? "Editar resposta" : "Responder"}
          {showReply ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>

        <button
          onClick={handleReject}
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger/10 border border-danger/20 text-danger text-xs font-medium hover:bg-danger/20 transition-colors disabled:opacity-50 ml-auto"
        >
          <X size={12} /> Remover
        </button>
      </div>

      {/* Reply form */}
      {showReply && (
        <form onSubmit={handleReply} className="px-4 pb-4 space-y-2">
          <textarea
            rows={3}
            maxLength={2000}
            placeholder="Escreva sua resposta... (ao enviar, o comentário é aprovado automaticamente)"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending || !reply.trim()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-white text-xs font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <Reply size={12} /> Enviar resposta e aprovar
            </button>
            <button type="button" onClick={() => setShowReply(false)} className="text-xs text-content-muted hover:text-content-primary">
              Cancelar
            </button>
          </div>
          {msg && <p className="text-xs text-success">{msg}</p>}
        </form>
      )}

      {msg && !showReply && (
        <p className="px-4 pb-3 text-xs text-danger">{msg}</p>
      )}
    </div>
  );
}

export function CommentModerationList({ pending, approved, rejected = [] }: Props) {
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");

  function handleAction() {
    window.location.reload();
  }

  const tabs = [
    { key: "pending",  label: `Pendentes (${pending.length})`   },
    { key: "approved", label: `Aprovados (${approved.length})`  },
    { key: "rejected", label: `Rejeitados (${rejected.length})` },
  ];

  const list = tab === "pending" ? pending : tab === "approved" ? approved : rejected;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-border-subtle pb-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as "pending" | "approved" | "rejected")}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              tab === t.key
                ? "text-primary border-b-2 border-primary"
                : "text-content-muted hover:text-content-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-content-muted">
          <MessageSquare size={32} />
          <p className="text-sm">
            {tab === "pending" ? "Nenhum comentário pendente." : tab === "approved" ? "Nenhum comentário aprovado ainda." : "Nenhum comentário rejeitado."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((comment) => (
            <CommentCard key={comment.id} comment={comment} onAction={handleAction} />
          ))}
        </div>
      )}
    </div>
  );
}
