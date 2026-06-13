import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getMyCourses } from "@/actions/student/student.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";
import { translations } from "@/lib/i18n/translations";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BookOpen, Clock, CheckCircle2, Play, Lock, ShoppingCart } from "lucide-react";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Meus Cursos" };

export default async function MeusCursosPage() {
  const [courses, session, idioma] = await Promise.all([
    getMyCourses(),
    getServerSession(authOptions),
    getIdiomaFromSession(),
  ]);

  const tx           = translations[idioma];
  const isES         = idioma === "ES";
  const studentEmail = session?.user?.email ?? "";
  const hasAny       = courses.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx.meusCursosTitle}
        description={isES ? "Cursos disponibles en tu plan." : "Cursos disponíveis no seu plano e próximas aquisições."}
      />

      {!hasAny ? (
        <Card padding="lg" className="flex flex-col items-center gap-4 py-16">
          <BookOpen size={36} className="text-content-muted" />
          <div className="text-center">
            <p className="text-title">{tx.nenhumCurso}</p>
            <p className="text-sm text-content-muted mt-1">{tx.nenhumCursoMsg}</p>
          </div>
          <Link href="/student/campos">
            <span className="text-sm text-primary hover:underline">
              {isES ? "Ver mis áreas →" : "Ver meus campos →"}
            </span>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((curso) => {
            if (curso.isUnlocked) {
              const pct = curso.totalLessons > 0
                ? Math.round((curso.completedLessons / curso.totalLessons) * 100)
                : 0;

              return (
                <Link key={curso.id} href={`/student/cursos/${curso.id}`}>
                  <div className="group h-full rounded-xl bg-surface-raised border border-border-subtle hover:border-primary/30 transition-all duration-200 hover:shadow-glow-sm overflow-hidden">
                    <div className="relative h-40 bg-gradient-to-br from-primary/20 via-surface-elevated to-surface-elevated overflow-hidden">
                      {curso.thumbnailUrl && (
                        <Image src={curso.thumbnailUrl} alt={curso.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                      )}
                      <div className="absolute inset-0 bg-black/20" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-12 h-12 rounded-full bg-primary/90 flex items-center justify-center shadow-glow-primary">
                          <Play size={18} className="text-white ml-0.5" />
                        </div>
                      </div>
                      <div className="absolute top-3 left-3">
                        <Badge variant="primary" size="sm">{curso.fieldName}</Badge>
                      </div>
                      {pct === 100 && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="success" size="sm" dot>{isES ? "Completado" : "Concluído"}</Badge>
                        </div>
                      )}
                    </div>

                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-content-primary group-hover:text-primary transition-colors line-clamp-2 leading-snug">{curso.title}</h3>
                        {curso.description && (
                          <p className="text-xs text-content-muted mt-1 line-clamp-2">{curso.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs text-content-muted">
                        <span className="flex items-center gap-1">
                          <Clock size={11} /> {curso.totalLessons} {isES ? "clase" : "aula"}{curso.totalLessons !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle2 size={11} /> {curso.completedLessons} {tx.concluidas}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-content-muted">{isES ? "Progreso" : "Progresso"}</span>
                          <span className="font-semibold text-primary">{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface-overlay overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-primary transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            }

            /* Locked */
            return (
              <div key={curso.id} className="relative rounded-xl bg-surface-raised border border-border-subtle overflow-hidden">
                <div className="relative h-40 bg-surface-elevated overflow-hidden">
                  {curso.thumbnailUrl && (
                    <Image src={curso.thumbnailUrl} alt={curso.title} fill className="object-cover opacity-30 grayscale" />
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-base/60">
                    <div className="w-10 h-10 rounded-full bg-surface-overlay border border-border-default flex items-center justify-center">
                      <Lock size={16} className="text-content-muted" />
                    </div>
                    <Badge variant="primary" size="sm">{curso.fieldName}</Badge>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-content-muted line-clamp-2 leading-snug">{curso.title}</h3>
                    {curso.description && (
                      <p className="text-xs text-content-muted/60 mt-1 line-clamp-2">{curso.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-content-muted/60">
                    <span className="flex items-center gap-1">
                      <BookOpen size={11} /> {curso.moduleCount} {isES ? "módulo" : "módulo"}{curso.moduleCount !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {curso.totalLessons} {isES ? "clase" : "aula"}{curso.totalLessons !== 1 ? "s" : ""}
                    </span>
                  </div>

                  {curso.checkoutUrl ? (
                    <a
                      href={`${curso.checkoutUrl}${studentEmail ? `?prefilled_email=${encodeURIComponent(studentEmail)}` : ""}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gradient-primary text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                    >
                      <ShoppingCart size={13} /> {isES ? "Adquirir curso" : "Adquirir curso"}
                    </a>
                  ) : (
                    <div className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-surface-elevated text-content-muted text-xs">
                      <Lock size={12} /> {isES ? "Contenido bloqueado" : "Conteúdo bloqueado"}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
