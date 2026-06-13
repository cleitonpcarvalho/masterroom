import Image from "next/image";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import {
  Users, BookOpen, Layers, FolderOpen, Play,
  TrendingUp, Clock, CheckCircle,
} from "lucide-react";

export const metadata = { title: "Dashboard Admin" };
export const dynamic  = "force-dynamic";

async function getDashboardStats() {
  const [students, campos, cursos, modulos, aulas, recentStudents, recentCourses] =
    await Promise.all([
      prisma.student.count(),
      prisma.field.count(),
      prisma.course.count(),
      prisma.module.count(),
      prisma.lesson.count(),
      prisma.student.findMany({
        take:    6,
        orderBy: { createdAt: "desc" },
        include: { profile: true },
      }),
      prisma.course.findMany({
        take:    4,
        orderBy: { createdAt: "desc" },
        include: { field: true, _count: { select: { modules: true } } },
      }),
    ]);

  return { students, campos, cursos, modulos, aulas, recentStudents, recentCourses };
}

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") redirect("/login");

  const stats = await getDashboardStats();
  const firstName = session.user.name?.split(" ")[0] ?? "Admin";

  const STATS = [
    { label: "Alunos",    value: stats.students, icon: Users,      color: "text-primary",   bg: "bg-primary/10" },
    { label: "Campos",    value: stats.campos,   icon: Layers,     color: "text-secondary", bg: "bg-secondary/10" },
    { label: "Cursos",    value: stats.cursos,   icon: BookOpen,   color: "text-tertiary",  bg: "bg-tertiary/10" },
    { label: "Módulos",   value: stats.modulos,  icon: FolderOpen, color: "text-info",      bg: "bg-info/10" },
    { label: "Aulas",     value: stats.aulas,    icon: Play,       color: "text-success",   bg: "bg-success/10" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Olá, ${firstName} 👋`}
        description="Visão geral da plataforma Master Room Members."
      />

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} padding="md">
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            <p className="text-2xl font-bold text-content-primary">{value}</p>
            <p className="text-xs text-content-muted mt-0.5">{label}</p>
          </Card>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Courses */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-heading-sm">Cursos Recentes</h2>
          {stats.recentCourses.length === 0 ? (
            <Card padding="md">
              <p className="text-sm text-content-muted text-center py-4">
                Nenhum curso cadastrado ainda.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stats.recentCourses.map((course) => (
                <Card key={course.id} padding="none" hoverable>
                  {course.thumbnailUrl ? (
                    <div className="relative w-full h-32">
                      <Image
                        src={course.thumbnailUrl}
                        alt={course.title}
                        fill
                        className="object-cover rounded-t-xl"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-32 rounded-t-xl bg-gradient-primary flex items-center justify-center">
                      <BookOpen size={32} className="text-white/50" />
                    </div>
                  )}
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" size="sm">{course.field.name}</Badge>
                      {course.isPublished ? (
                        <Badge variant="success" size="sm" dot>Publicado</Badge>
                      ) : (
                        <Badge variant="neutral" size="sm">Rascunho</Badge>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-content-primary line-clamp-1">
                      {course.title}
                    </p>
                    <p className="text-xs text-content-muted">
                      {course._count.modules} módulo(s) · Nível {course.level}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Recent Students */}
        <div className="space-y-3">
          <h2 className="text-heading-sm">Últimos Alunos</h2>
          <Card padding="md">
            {stats.recentStudents.length === 0 ? (
              <p className="text-sm text-content-muted text-center py-4">
                Nenhum aluno cadastrado ainda.
              </p>
            ) : (
              <div className="space-y-4">
                {stats.recentStudents.map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <Avatar
                      name={s.profile ? `${s.profile.firstName} ${s.profile.lastName}` : s.email}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-content-primary truncate">
                        {s.profile ? `${s.profile.firstName} ${s.profile.lastName}` : "—"}
                      </p>
                      <p className="text-[10px] text-content-muted truncate">{s.email}</p>
                    </div>
                    {s.isActive ? (
                      <CheckCircle size={12} className="text-success shrink-0" />
                    ) : (
                      <Clock size={12} className="text-content-muted shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick links */}
          <Card padding="md" className="space-y-2">
            <p className="text-xs font-semibold text-content-secondary mb-3">Ações rápidas</p>
            {[
              { href: "/admin/campos/novo",  label: "+ Novo Campo" },
              { href: "/admin/cursos",       label: "+ Novo Curso" },
              { href: "/admin/alunos",       label: "+ Novo Aluno" },
            ].map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-content-secondary hover:bg-surface-hover hover:text-content-primary transition-colors"
              >
                <TrendingUp size={12} className="text-primary" />
                {label}
              </a>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
