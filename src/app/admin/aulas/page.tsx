import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { Play } from "lucide-react";

export const metadata = { title: "Aulas" };
export const dynamic  = "force-dynamic";

export default async function AulasPage() {
  await requireAdmin();

  const aulas = await prisma.lesson.findMany({
    orderBy: [{ module: { course: { title: "asc" } } }, { module: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: {
      module: { include: { course: { include: { field: true } } } },
      _count: { select: { files: true } },
    },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Aulas"
        description={`${aulas.length} aula(s) na plataforma. Gerencie em cada curso.`}
      />

      <div className="rounded-xl border border-border-subtle overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-raised border-b border-border-subtle">
              <th className="text-left px-4 py-3 text-label">Aula</th>
              <th className="text-left px-4 py-3 text-label hidden lg:table-cell">Módulo</th>
              <th className="text-left px-4 py-3 text-label hidden md:table-cell">Curso</th>
              <th className="text-left px-4 py-3 text-label hidden sm:table-cell">Arquivos</th>
              <th className="text-left px-4 py-3 text-label">Status</th>
              <th className="text-right px-4 py-3 text-label">Gerenciar</th>
            </tr>
          </thead>
          <tbody>
            {aulas.map((aula, i) => (
              <tr key={aula.id} className={`border-b border-border-subtle last:border-0 hover:bg-surface-elevated transition-colors ${i % 2 === 0 ? "bg-surface-base" : "bg-surface-raised/50"}`}>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <Play size={13} className="text-primary shrink-0" />
                    <span className="font-medium text-content-primary line-clamp-1">{aula.title}</span>
                    {aula.isFree && <Badge variant="success" size="sm">Free</Badge>}
                  </div>
                </td>
                <td className="px-4 py-3.5 hidden lg:table-cell text-content-secondary text-xs line-clamp-1">
                  {aula.module.title}
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell">
                  <span className="text-xs text-content-secondary line-clamp-1">
                    {aula.module.course.title}
                  </span>
                </td>
                <td className="px-4 py-3.5 hidden sm:table-cell">
                  <Badge variant="neutral" size="sm">{aula._count.files}</Badge>
                </td>
                <td className="px-4 py-3.5">
                  <Badge variant={aula.isPublished ? "success" : "neutral"} size="sm">
                    {aula.isPublished ? "Publicada" : "Rascunho"}
                  </Badge>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/admin/cursos/${aula.module.courseId}`}
                    className="text-xs text-primary hover:underline"
                  >
                    Ver Curso →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {aulas.length === 0 && (
          <div className="p-10 text-center">
            <p className="text-sm text-content-muted">Nenhuma aula cadastrada.</p>
          </div>
        )}
      </div>
    </div>
  );
}
