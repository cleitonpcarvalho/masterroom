import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getCampoWithCourses } from "@/actions/student/student.actions";
import { Badge } from "@/components/ui/Badge";
import {
  ChevronLeft, Lock, Play, BookOpen, CheckCircle2,
  Clock, ShoppingCart,
} from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: params.slug };
}

export default async function CampoDetailPage({ params }: { params: { slug: string } }) {
  const [data, session] = await Promise.all([
    getCampoWithCourses(params.slug),
    getServerSession(authOptions),
  ]);
  if (!data) notFound();

  const studentEmail = session?.user?.email ?? "";

  const { field, access, courses } = data;
  const unlocked = courses.filter((c) => c.isUnlocked);
  const locked   = courses.filter((c) => !c.isUnlocked);

  const totalLessons     = unlocked.reduce((s, c) => s + c.totalLessons, 0);
  const completedLessons = unlocked.reduce((s, c) => s + c.completedLessons, 0);
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* ── Breadcrumb ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 text-sm text-content-muted">
        <Link href="/student/campos" className="hover:text-content-primary transition-colors flex items-center gap-1">
          <ChevronLeft size={14} /> Campos
        </Link>
        <span>/</span>
        <span className="text-content-primary">{field.name}</span>
      </div>

      {/* ── Campo header ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-raised">
        {/* Background */}
        {field.imageUrl && (
          <Image src={field.imageUrl} alt={field.name} fill className="object-cover opacity-10" />
        )}
        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-6">
            <div className="flex-1">
              <Badge variant="primary" size="sm" className="mb-3">
                Nível atual: {access.currentLevel} / {field.maxLevels}
              </Badge>
              <h1 className="text-heading-lg mb-2">{field.name}</h1>
              {field.description && (
                <p className="text-content-secondary text-sm max-w-xl">{field.description}</p>
              )}
            </div>

            {/* Progress ring area */}
            <div className="sm:text-right space-y-1 shrink-0">
              <p className="text-3xl font-bold text-content-primary">{pct}%</p>
              <p className="text-xs text-content-muted">
                {completedLessons} / {totalLessons} aulas concluídas
              </p>
              <div className="h-2 w-full sm:w-48 rounded-full bg-surface-overlay overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-primary transition-all duration-700"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Unlocked courses ────────────────────────────────────────── */}
      {unlocked.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-heading-sm flex items-center gap-2">
            <CheckCircle2 size={18} className="text-success" />
            Cursos Disponíveis ({unlocked.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {unlocked.map((curso) => {
              const cpct = curso.totalLessons > 0
                ? Math.round((curso.completedLessons / curso.totalLessons) * 100)
                : 0;
              const firstIncompletePath = cpct < 100
                ? `/student/cursos/${curso.id}`
                : `/student/cursos/${curso.id}`;

              return (
                <Link key={curso.id} href={firstIncompletePath}>
                  <div className="group h-full rounded-xl bg-surface-raised border border-border-subtle hover:border-primary/30 transition-all duration-200 hover:shadow-glow-sm overflow-hidden">
                    {/* Thumbnail */}
                    <div className="relative h-36 bg-gradient-to-br from-primary/20 via-surface-elevated to-surface-elevated overflow-hidden">
                      {curso.thumbnailUrl && (
                        <Image
                          src={curso.thumbnailUrl}
                          alt={curso.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-glow-primary">
                          <Play size={18} className="text-white ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute top-3 right-3">
                        <Badge variant="neutral" size="sm">Nível {curso.level}</Badge>
                      </div>
                      {cpct === 100 && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="success" size="sm" dot>Concluído</Badge>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-content-primary group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {curso.title}
                        </h3>
                        {curso.description && (
                          <p className="text-xs text-content-muted mt-1 line-clamp-2">
                            {curso.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-content-muted">
                        <span className="flex items-center gap-1">
                          <BookOpen size={11} /> {curso.moduleCount} módulo{curso.moduleCount !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={11} /> {curso.totalLessons} aula{curso.totalLessons !== 1 ? "s" : ""}
                        </span>
                      </div>

                      {/* Progress */}
                      <div className="space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-surface-overlay overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-primary"
                            style={{ width: `${cpct}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-content-muted">
                          {curso.completedLessons}/{curso.totalLessons} aulas · {cpct}%
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Locked courses ──────────────────────────────────────────── */}
      {locked.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-heading-sm flex items-center gap-2">
            <Lock size={18} className="text-content-muted" />
            Próximos Níveis ({locked.length})
          </h2>
          <p className="text-sm text-content-muted -mt-2">
            Estes cursos requerem um nível mais avançado. Avance nos cursos anteriores ou adquira acesso.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {locked.map((curso) => (
              <div
                key={curso.id}
                className="relative rounded-xl bg-surface-raised border border-border-subtle overflow-hidden"
              >
                {/* Thumbnail (grayscale + blur) */}
                <div className="relative h-36 bg-surface-elevated overflow-hidden">
                  {curso.thumbnailUrl && (
                    <Image
                      src={curso.thumbnailUrl}
                      alt={curso.title}
                      fill
                      className="object-cover opacity-30 grayscale"
                    />
                  )}
                  {/* Lock overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-base/60">
                    <div className="w-10 h-10 rounded-full bg-surface-overlay border border-border-default flex items-center justify-center">
                      <Lock size={16} className="text-content-muted" />
                    </div>
                    <Badge variant="neutral" size="sm">Nível {curso.level} necessário</Badge>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-content-muted line-clamp-2 leading-snug">
                      {curso.title}
                    </h3>
                    {curso.description && (
                      <p className="text-xs text-content-muted/60 mt-1 line-clamp-2">
                        {curso.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-content-muted/60">
                    <span className="flex items-center gap-1">
                      <BookOpen size={11} /> {curso.moduleCount} módulo{curso.moduleCount !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {curso.totalLessons} aula{curso.totalLessons !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {curso.checkoutUrl ? (
                    <a
                      href={`${curso.checkoutUrl}${studentEmail ? `?prefilled_email=${encodeURIComponent(studentEmail)}` : ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gradient-primary text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <ShoppingCart size={13} /> Adquirir curso
                    </a>
                  ) : (
                    <div className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-surface-elevated text-content-muted text-xs">
                      <Lock size={12} /> Conteúdo bloqueado
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
