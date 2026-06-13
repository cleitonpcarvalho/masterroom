import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCursoById } from "@/actions/admin/curso.actions";
import { DragDropLessons } from "@/components/admin/cursos/DragDropLessons";
import { Badge } from "@/components/ui/Badge";
import { ChevronLeft, Eye } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const curso = await getCursoById(params.id);
  return { title: curso?.title ?? "Curso" };
}

export default async function CursoDetailPage({ params }: { params: { id: string } }) {
  const curso = await getCursoById(params.id);

  if (!curso) notFound();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-content-muted">
        <Link href="/admin/cursos" className="hover:text-content-primary transition-colors flex items-center gap-1">
          <ChevronLeft size={14} /> Cursos
        </Link>
        <span>/</span>
        <span className="text-content-primary">{curso.title}</span>
      </div>

      {/* Header */}
      <div className="flex items-start gap-4">
        {curso.thumbnailUrl ? (
          <div className="relative w-24 h-16 rounded-lg overflow-hidden hidden sm:block shrink-0">
            <Image
              src={curso.thumbnailUrl}
              alt={curso.title}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-24 h-16 rounded-lg bg-gradient-primary hidden sm:block shrink-0" />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="primary" size="sm">{curso.field.name}</Badge>
            <Badge variant="neutral" size="sm">Nível {curso.level}</Badge>
            {curso.isPublished ? (
              <Badge variant="success" size="sm" dot>Publicado</Badge>
            ) : (
              <Badge variant="neutral" size="sm">Rascunho</Badge>
            )}
          </div>
          <h1 className="text-heading-md">{curso.title}</h1>
          {curso.description && (
            <p className="text-sm text-content-secondary mt-1 line-clamp-2">{curso.description}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/student/cursos/${curso.id}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-default text-xs font-medium text-content-secondary hover:text-content-primary hover:border-border-strong transition-colors"
          >
            <Eye size={13} /> Preview
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Módulos", value: curso.modules.length },
          { label: "Aulas",   value: curso.modules.reduce((acc, m) => acc + m.lessons.length, 0) },
          { label: "Arquivos", value: curso.modules.reduce((acc, m) => acc + m.lessons.reduce((a, l) => a + l._count.files, 0), 0) },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl bg-surface-raised border border-border-subtle p-4 text-center">
            <p className="text-xl font-bold text-content-primary">{value}</p>
            <p className="text-xs text-content-muted">{label}</p>
          </div>
        ))}
      </div>

      {/* Modules + Lessons */}
      <DragDropLessons
        courseId={curso.id}
        initialModules={curso.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) => ({
            ...l,
            files: l.files.map((f) => ({
              id:       f.id,
              name:     f.name,
              fileUrl:  f.fileUrl,
              fileType: f.fileType,
            })),
            _count: l._count,
          })),
        }))}
      />
    </div>
  );
}
