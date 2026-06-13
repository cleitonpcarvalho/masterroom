import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCursoForStudent } from "@/actions/student/student.actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  ChevronLeft, Play, CheckCircle2, Clock, BookOpen,
  Lock, ShoppingCart,
} from "lucide-react";
import { ModulesAccordion } from "@/components/student/ModulesAccordion";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: "Curso" };
}

export default async function CursoDetailPage({ params }: { params: { id: string } }) {
  const curso = await getCursoForStudent(params.id);
  if (!curso) notFound();

  const pct = curso.totalLessons > 0
    ? Math.round((curso.completedLessons / curso.totalLessons) * 100)
    : 0;

  return (
    <div className="space-y-8">
      {/* ── Breadcrumb ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 text-sm text-content-muted">
        <Link href={`/student/campos/${curso.fieldSlug}`} className="hover:text-content-primary transition-colors flex items-center gap-1">
          <ChevronLeft size={14} /> {curso.fieldName}
        </Link>
        <span>/</span>
        <span className="text-content-primary truncate max-w-[200px]">{curso.title}</span>
      </div>

      {/* ── Course hero — always dark, independent of theme ────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10" style={{ backgroundColor: "#141420" }}>
        {/* Background thumbnail */}
        {curso.thumbnailUrl && (
          <div className="absolute inset-0">
            <Image
              src={curso.thumbnailUrl}
              alt={curso.title}
              fill
              className="object-cover opacity-15"
            />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to right, #141420 0%, rgba(20,20,32,0.92) 55%, transparent 100%)" }} />
          </div>
        )}

        <div className="relative flex flex-col sm:flex-row gap-6 p-6 sm:p-8">
          {/* Thumbnail (small, desktop only) */}
          {curso.thumbnailUrl && (
            <div className="relative w-full sm:w-40 h-32 sm:h-auto rounded-xl overflow-hidden shrink-0 hidden sm:block">
              <Image
                src={curso.thumbnailUrl}
                alt={curso.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Info — texto sempre claro (box é sempre escura) */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="sm">{curso.fieldName}</Badge>
              <Badge variant="neutral" size="sm">Nível {curso.level}</Badge>
              {pct === 100 && <Badge variant="success" size="sm" dot>Concluído</Badge>}
              {!curso.isUnlocked && <Badge variant="warning" size="sm"><Lock size={10} className="mr-1" />Bloqueado</Badge>}
            </div>

            <h1 className="text-heading-md leading-tight !text-white">{curso.title}</h1>

            {curso.description && (
              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "rgba(255,255,255,0.75)" }}>{curso.description}</p>
            )}

            {/* Stats row */}
            <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
              <span className="flex items-center gap-1.5">
                <BookOpen size={13} /> {curso.modules.length} módulo{curso.modules.length !== 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={13} /> {curso.totalLessons} aula{curso.totalLessons !== 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-success" />
                {curso.completedLessons} concluídas
              </span>
            </div>

            {/* Progress */}
            <div className="space-y-1.5 max-w-sm">
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "rgba(255,255,255,0.55)" }}>Progresso</span>
                <span className="font-bold text-primary">{pct}%</span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.12)" }}>
                <div
                  className="h-full rounded-full bg-gradient-primary transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="shrink-0 flex flex-row sm:flex-col items-start sm:items-end gap-3">
            {curso.isUnlocked ? (
              curso.firstIncomplete ? (
                <Link href={`/student/aula/${curso.firstIncomplete}`}>
                  <Button size="md" leftIcon={<Play size={16} />}>
                    {pct > 0 && pct < 100 ? "Continuar" : "Começar"}
                  </Button>
                </Link>
              ) : (
                <Button size="md" variant="outlined" leftIcon={<CheckCircle2 size={16} />} disabled>
                  Concluído
                </Button>
              )
            ) : (
              curso.checkoutUrl ? (
                <a href={curso.checkoutUrl} target="_blank" rel="noopener noreferrer">
                  <Button size="md" leftIcon={<ShoppingCart size={16} />}>
                    Acessar agora
                  </Button>
                </a>
              ) : (
                <Button size="md" disabled leftIcon={<Lock size={16} />}>
                  Bloqueado
                </Button>
              )
            )}
          </div>
        </div>
      </div>

      {/* ── Modules & Lessons ───────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-heading-sm">Conteúdo do Curso</h2>
        <ModulesAccordion modules={curso.modules} isUnlocked={curso.isUnlocked} />
      </section>
    </div>
  );
}
