import Image from "next/image";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { getStudentDashboard } from "@/actions/student/student.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";
import { translations } from "@/lib/i18n/translations";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Play, BookOpen, Layers, CheckCircle2, ChevronRight, Sparkles, Smartphone,
} from "lucide-react";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function StudentDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "STUDENT") redirect("/login");

  const [data, idioma] = await Promise.all([
    getStudentDashboard(),
    getIdiomaFromSession(),
  ]);

  const tx        = translations[idioma];
  const firstName = data.firstName || session.user.name?.split(" ")[0] || (idioma === "ES" ? "Estudiante" : "Aluno");

  return (
    <div className="space-y-8">
      {/* ── Hero greeting ───────────────────────────────────────────── */}
      {/* dark: gradiente roxo  |  light: card branco (via .hero-greeting em globals.css) */}
      <div className="hero-greeting relative overflow-hidden rounded-2xl border p-6 sm:p-8">
        {/* Blur decorativo — oculto em light mode via .hero-greeting-blob */}
        <div className="hero-greeting-blob absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={14} className="text-primary" />
            <span className="text-xs font-medium text-primary">{tx.bemVindo}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-content-primary mb-2">
            {tx.ola}, {firstName}. 👋
          </h1>
          <p className="text-content-secondary text-sm sm:text-base max-w-lg">
            {tx.continuarJornada}
          </p>

          {data.continuLesson && (
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <Link href={`/student/aula/${data.continuLesson.aulaId}`}>
                <Button size="md" leftIcon={<Play size={16} />}>
                  {tx.continuarEstudando}
                </Button>
              </Link>
              <Link href="/student/campos">
                <Button variant="outlined" size="md">
                  {tx.verMeusCampos}
                </Button>
              </Link>
            </div>
          )}

          {!data.continuLesson && data.campos.length === 0 && (
            <div className="mt-5">
              <p className="text-sm text-content-muted">{tx.nenhumCampo}</p>
            </div>
          )}

          {!data.continuLesson && data.campos.length > 0 && (
            <div className="mt-5">
              <Link href="/student/campos">
                <Button size="md" leftIcon={<BookOpen size={16} />}>
                  {tx.explorarCampos}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Stats ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: tx.campos,               value: data.stats.campos,          icon: Layers,       color: "text-primary",   bg: "bg-primary/10",   href: "/student/campos" },
          { label: tx.cursos,               value: data.stats.courses,         icon: BookOpen,     color: "text-secondary", bg: "bg-secondary/10", href: "/student/cursos" },
          { label: "Apps",                  value: data.stats.apps,            icon: Smartphone,   color: "text-warning",   bg: "bg-warning/10",   href: "/student/apps" },
          { label: tx.aulasConcluidasLabel, value: data.stats.completedLessons,icon: CheckCircle2, color: "text-success",   bg: "bg-success/10",   href: null },
        ].map(({ label, value, icon: Icon, color, bg, href }) => {
          const inner = (
            <Card key={label} padding="md" className={href ? "hover:border-primary/30 transition-colors cursor-pointer" : ""}>
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mb-3`}>
                <Icon size={15} className={color} />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-content-primary">{value}</p>
              <p className="text-xs text-content-muted mt-0.5 leading-tight">{label}</p>
            </Card>
          );
          return href
            ? <Link key={label} href={href}>{inner}</Link>
            : <div key={label}>{inner}</div>;
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Continue lesson ──────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-heading-sm">
            {data.continuLesson ? tx.continueDeParou : tx.comeceAgora}
          </h2>

          {data.continuLesson ? (
            <Link href={`/student/aula/${data.continuLesson.aulaId}`} className="block group">
              <Card padding="none" className="overflow-hidden hover:border-primary/30 transition-colors">
                <div className="relative h-44 sm:h-52 bg-gradient-to-br from-primary/30 via-surface-elevated to-surface-elevated">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-primary/90 group-hover:bg-primary flex items-center justify-center shadow-glow-primary transition-all duration-200 group-hover:scale-105">
                      <Play size={22} className="text-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4"
                    style={{ background: "linear-gradient(to top, #0F0F12 0%, transparent 100%)" }}
                  >
                    <Badge variant="primary" size="sm" className="mb-2">
                      {data.continuLesson.campoName}
                    </Badge>
                    <p className="text-xs text-content-muted mb-0.5">
                      {tx.modulo} {data.continuLesson.moduleIdx} — {data.continuLesson.moduleTitle}
                    </p>
                    <p className="text-base font-semibold text-content-primary leading-snug">
                      {data.continuLesson.aulaTitle}
                    </p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-3">
                  <p className="text-xs text-content-muted mb-1.5">
                    {tx.curso_label}: <span className="text-content-secondary">{data.continuLesson.cursoTitle}</span>
                  </p>
                  <span className="text-xs font-medium text-primary group-hover:underline">
                    {tx.assistirAula}
                  </span>
                </div>
              </Card>
            </Link>
          ) : (
            <Card padding="lg" className="flex flex-col items-center justify-center gap-4 min-h-[180px]">
              <BookOpen size={36} className="text-content-muted" />
              <p className="text-sm text-content-muted text-center">
                {data.campos.length > 0 ? tx.concluidoTudo : tx.nenhumConteudo}
              </p>
              {data.campos.length > 0 && (
                <Link href="/student/campos">
                  <Button variant="outlined" size="sm">{tx.explorarCamposBtn}</Button>
                </Link>
              )}
            </Card>
          )}
        </div>

        {/* ── Meus Campos ──────────────────────────────────────────── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-heading-sm">{tx.meusCampos}</h2>
            {data.campos.length > 0 && (
              <Link href="/student/campos" className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
                {tx.verTodos} <ChevronRight size={12} />
              </Link>
            )}
          </div>

          {data.campos.length === 0 ? (
            <Card padding="md" className="flex flex-col items-center gap-3 py-8">
              <Layers size={28} className="text-content-muted" />
              <p className="text-sm text-content-muted text-center">{tx.nenhumCampoAtivo}</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {data.campos.slice(0, 4).map((campo) => {
                const pct = campo.totalLessons > 0
                  ? Math.round((campo.completedLessons / campo.totalLessons) * 100)
                  : 0;
                return (
                  <Link key={campo.id} href={`/student/campos/${campo.slug}`}>
                    <Card padding="none" hoverable className="overflow-hidden">
                      <div className="flex items-center gap-3 p-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-primary shrink-0 flex items-center justify-center overflow-hidden">
                          {campo.imageUrl ? (
                            <Image src={campo.imageUrl} alt={campo.name} width={40} height={40} className="object-cover w-full h-full" />
                          ) : (
                            <Layers size={16} className="text-white" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-content-primary truncate">{campo.name}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex-1 h-1 rounded-full bg-surface-overlay overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-[10px] text-content-muted shrink-0">{pct}%</span>
                          </div>
                          <p className="text-[10px] text-content-muted mt-0.5">
                            {tx.nivel} {campo.currentLevel} · {campo.accessibleCount} {campo.accessibleCount !== 1 ? tx.cursoPlural : tx.curso}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
