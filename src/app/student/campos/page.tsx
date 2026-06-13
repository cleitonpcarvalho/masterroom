import Image from "next/image";
import Link from "next/link";
import { getMyCampos } from "@/actions/student/student.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";
import { translations } from "@/lib/i18n/translations";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { Layers, BookOpen, CheckCircle2, ChevronRight, Lock } from "lucide-react";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Meus Campos" };

export default async function CamposPage() {
  const [campos, idioma] = await Promise.all([getMyCampos(), getIdiomaFromSession()]);
  const tx    = translations[idioma];
  const isES  = idioma === "ES";

  return (
    <div className="space-y-6">
      <PageHeader
        title={tx.meusCamposTitle}
        description={tx.meusCamposDesc}
      />

      {campos.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-center gap-4 py-16">
          <div className="w-16 h-16 rounded-2xl bg-surface-elevated flex items-center justify-center">
            <Layers size={28} className="text-content-muted" />
          </div>
          <div className="text-center">
            <p className="text-title">{tx.nenhumCampoDisp}</p>
            <p className="text-sm text-content-muted mt-1">{tx.nenhumCampoMsg}</p>
          </div>
          <Link href="/student/suporte">
            <span className="text-sm text-primary hover:underline">
              {isES ? "Hablar con soporte →" : "Falar com suporte →"}
            </span>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {campos.map((campo) => {
            const pct    = campo.totalLessons > 0
              ? Math.round((campo.completedLessons / campo.totalLessons) * 100)
              : 0;
            const locked = campo.accessibleCount < campo.totalCourses;

            return (
              <Link key={campo.id} href={`/student/campos/${campo.slug}`}>
                <div className="group h-full rounded-2xl bg-surface-raised border border-border-subtle hover:border-primary/30 transition-all duration-200 hover:shadow-glow-sm overflow-hidden">
                  {/* Top banner */}
                  <div className="relative h-32 bg-gradient-to-br from-primary/30 via-surface-elevated to-surface-elevated overflow-hidden">
                    {campo.imageUrl && (
                      <Image src={campo.imageUrl} alt={campo.name} fill className="object-cover opacity-40" />
                    )}
                    <div className="absolute inset-0 p-4 flex flex-col justify-between">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-xl bg-black/30 backdrop-blur-sm flex items-center justify-center">
                          <Layers size={18} className="text-white" />
                        </div>
                        <Badge variant="primary" size="sm">
                          {tx.nivel} {campo.currentLevel}
                        </Badge>
                      </div>
                      <h3 className="text-base font-bold text-white drop-shadow-sm">{campo.name}</h3>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-4">
                    {campo.description && (
                      <p className="text-xs text-content-secondary line-clamp-2">{campo.description}</p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-content-muted">
                      <span className="flex items-center gap-1">
                        <BookOpen size={12} />
                        {campo.accessibleCount} {campo.accessibleCount !== 1 ? tx.cursoPlural : tx.curso}
                      </span>
                      <span className="flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        {campo.completedLessons} / {campo.totalLessons} {tx.aulas}
                      </span>
                      {locked && (
                        <span className="flex items-center gap-1 text-warning">
                          <Lock size={11} />
                          {campo.totalCourses - campo.accessibleCount} {isES ? "bloqueados" : "bloqueado(s)"}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-content-muted">{isES ? "Progreso general" : "Progresso geral"}</span>
                        <span className="font-semibold text-primary">{pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-surface-overlay overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-primary transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      {campo.expiresAt && (
                        <p className="text-[10px] text-content-muted">
                          {isES ? "Expira" : "Expira"}: {new Date(campo.expiresAt).toLocaleDateString(isES ? "es-ES" : "pt-BR")}
                        </p>
                      )}
                      <span className="ml-auto text-xs font-medium text-primary group-hover:underline flex items-center gap-1">
                        {isES ? "Explorar" : "Explorar"} <ChevronRight size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
