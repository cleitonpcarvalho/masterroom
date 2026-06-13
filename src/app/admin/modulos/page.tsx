import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { FolderOpen } from "lucide-react";

export const metadata = { title: "Módulos" };
export const dynamic  = "force-dynamic";

export default async function ModulosPage() {
  await requireAdmin();

  const modulos = await prisma.module.findMany({
    orderBy: [{ course: { title: "asc" } }, { sortOrder: "asc" }],
    include: {
      course: { include: { field: true } },
      _count: { select: { lessons: true } },
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Módulos"
        description="Todos os módulos da plataforma. Gerencie individualmente em cada curso."
      />

      <div className="rounded-xl border border-border-subtle overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-raised border-b border-border-subtle">
              <th className="text-left px-4 py-3 text-label">Módulo</th>
              <th className="text-left px-4 py-3 text-label hidden md:table-cell">Curso</th>
              <th className="text-left px-4 py-3 text-label hidden lg:table-cell">Campo</th>
              <th className="text-left px-4 py-3 text-label">Aulas</th>
              <th className="text-left px-4 py-3 text-label">Status</th>
              <th className="text-right px-4 py-3 text-label">Ver Curso</th>
            </tr>
          </thead>
          <tbody>
            {modulos.map((m, i) => (
              <tr key={m.id} className={`border-b border-border-subtle last:border-0 hover:bg-surface-elevated transition-colors ${i % 2 === 0 ? "bg-surface-base" : "bg-surface-raised/50"}`}>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <FolderOpen size={14} className="text-secondary shrink-0" />
                    <span className="font-medium text-content-primary">{m.title}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell text-content-secondary">{m.course.title}</td>
                <td className="px-4 py-3.5 hidden lg:table-cell">
                  <Badge variant="primary" size="sm">{m.course.field.name}</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant="neutral" size="sm">{m._count.lessons}</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={m.isPublished ? "success" : "neutral"} size="sm">
                    {m.isPublished ? "Publicado" : "Rascunho"}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/admin/cursos/${m.courseId}`}
                    className="text-xs text-primary hover:underline"
                  >
                    Gerenciar →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {modulos.length === 0 && (
          <div className="p-10 text-center">
            <p className="text-sm text-content-muted">Nenhum módulo cadastrado.</p>
          </div>
        )}
      </div>
    </div>
  );
}
