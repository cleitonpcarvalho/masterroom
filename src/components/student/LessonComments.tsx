"use client";

import { useState, useTransition } from "react";
import { Send, Clock, CheckCircle2, MessageSquare } from "lucide-react";
import { createComment } from "@/actions/student/comment.actions";
import { Avatar } from "@/components/ui/Avatar";
import type { Idioma } from "@/lib/i18n/translations";

interface Comment {
  id:         string;
  content:    string;
  status:     "PENDING" | "APPROVED" | "REJECTED";
  adminReply: string | null;
  repliedAt:  Date | null;
  createdAt:  Date;
  isOwn:      boolean;
  student: {
    name:      string;
    avatarUrl: string | null;
  };
}

interface LessonCommentsProps {
  lessonId: string;
  comments: Comment[];
  idioma:   Idioma;
}

export function LessonComments({ lessonId, comments: initial, idioma }: LessonCommentsProps) {
  const isES = idioma === "ES";
  const [comments, setComments]   = useState(initial);
  const [content, setContent]     = useState("");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage]     = useState<{ text: string; ok: boolean } | null>(null);

  const tx = {
    title:        isES ? "Comentarios" : "Comentários",
    placeholder:  isES ? "Escribe tu comentario..." : "Escreva seu comentário...",
    send:         isES ? "Enviar" : "Enviar",
    pending:      isES ? "Esperando aprobación" : "Aguardando aprovação",
    noComments:   isES ? "Aún no hay comentarios. ¡Sé el primero!" : "Ainda não há comentários. Seja o primeiro!",
    adminReply:   isES ? "Respuesta del instructor" : "Resposta do instrutor",
    chars:        isES ? "caracteres restantes" : "caracteres restantes",
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setMessage(null);

    startTransition(async () => {
      const result = await createComment({ lessonId, content: content.trim() });
      if (result.success) {
        // Adiciona o comentário localmente como pendente
        setComments((prev) => [
          ...prev,
          {
            id:         result.data.id,
            content:    content.trim(),
            status:     "PENDING",
            adminReply: null,
            repliedAt:  null,
            createdAt:  new Date(),
            isOwn:      true,
            student:    { name: isES ? "Tú" : "Você", avatarUrl: null },
          },
        ]);
        setContent("");
        setMessage({ text: isES ? "¡Comentario enviado para aprobación!" : "Comentário enviado para aprovação!", ok: true });
        setTimeout(() => setMessage(null), 4000);
      } else {
        setMessage({ text: result.error, ok: false });
      }
    });
  }

  const remaining = 2000 - content.length;

  return (
    <div className="space-y-6 border-t border-border-subtle pt-6">
      {/* Header */}
      <div className="flex items-center gap-2">
        <MessageSquare size={18} className="text-content-muted" />
        <h3 className="text-heading-sm">{tx.title}</h3>
        {comments.length > 0 && (
          <span className="text-xs text-content-muted bg-surface-elevated px-2 py-0.5 rounded-full">
            {comments.filter((c) => c.status === "APPROVED").length}
          </span>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          rows={3}
          maxLength={2000}
          placeholder={tx.placeholder}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={isPending}
          className="w-full rounded-xl bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none disabled:opacity-50"
        />
        <div className="flex items-center justify-between">
          <span className={`text-xs ${remaining < 100 ? "text-warning" : "text-content-muted"}`}>
            {remaining} {tx.chars}
          </span>
          <button
            type="submit"
            disabled={isPending || !content.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={13} />
            {isPending ? "..." : tx.send}
          </button>
        </div>

        {message && (
          <p className={`text-xs px-3 py-2 rounded-lg border ${
            message.ok
              ? "text-success bg-success/10 border-success/20"
              : "text-danger bg-danger/10 border-danger/20"
          }`}>
            {message.text}
          </p>
        )}
      </form>

      {/* Lista de comentários */}
      {comments.length === 0 ? (
        <p className="text-sm text-content-muted text-center py-8">{tx.noComments}</p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className={`space-y-3 rounded-xl p-4 border ${
              comment.status === "PENDING"
                ? "bg-surface-elevated/50 border-border-subtle opacity-80"
                : "bg-surface-elevated border-border-subtle"
            }`}>
              {/* Cabeçalho do comentário */}
              <div className="flex items-start gap-3">
                <Avatar src={comment.student.avatarUrl} name={comment.student.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-content-primary">
                      {comment.student.name}
                    </span>
                    <span className="text-xs text-content-muted">
                      {new Date(comment.createdAt).toLocaleDateString(isES ? "es-ES" : "pt-BR", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </span>
                    {comment.status === "PENDING" && comment.isOwn && (
                      <span className="flex items-center gap-1 text-xs text-warning bg-warning/10 px-2 py-0.5 rounded-full">
                        <Clock size={10} /> {tx.pending}
                      </span>
                    )}
                    {comment.status === "APPROVED" && comment.isOwn && (
                      <span className="flex items-center gap-1 text-xs text-success">
                        <CheckCircle2 size={10} />
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-content-secondary mt-1 leading-relaxed whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </div>
              </div>

              {/* Resposta do admin */}
              {comment.adminReply && (
                <div className="ml-9 pl-4 border-l-2 border-primary/40 space-y-1">
                  <p className="text-xs font-semibold text-primary">{tx.adminReply}</p>
                  <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">
                    {comment.adminReply}
                  </p>
                  {comment.repliedAt && (
                    <p className="text-[10px] text-content-muted">
                      {new Date(comment.repliedAt).toLocaleDateString(isES ? "es-ES" : "pt-BR", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
