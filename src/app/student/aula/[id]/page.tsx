import Link from "next/link";
import { notFound } from "next/navigation";
import { getAulaForStudent } from "@/actions/student/student.actions";
import { getLessonComments } from "@/actions/student/comment.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";
import { VideoPlayer, PdfViewer } from "@/components/student/VideoPlayer";
import { LessonSidebar } from "@/components/student/LessonSidebar";
import { MarkCompleteButton } from "@/components/student/MarkCompleteButton";
import { LessonComments } from "@/components/student/LessonComments";
import { DripCountdown } from "@/components/student/DripCountdown";
import { Badge } from "@/components/ui/Badge";
import {
  ChevronLeft, ChevronRight, Download,
  FileText, FileArchive, FileAudio, File, Clock,
} from "lucide-react";
import { parseVideoUrl, formatDuration } from "@/lib/utils/video";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: "Aula" };
}

function FileIcon({ type }: { type: string | null }) {
  const t = (type ?? "").toLowerCase();
  if (t.includes("pdf"))                        return <FileText   size={15} className="text-danger" />;
  if (t.includes("zip") || t.includes("rar"))   return <FileArchive size={15} className="text-warning" />;
  if (t.includes("mp3") || t.includes("audio")) return <FileAudio  size={15} className="text-info" />;
  return <File size={15} className="text-content-muted" />;
}

export default async function AulaPage({ params }: { params: { id: string } }) {
  const [aula, comments, idioma] = await Promise.all([
    getAulaForStudent(params.id),
    getLessonComments(params.id),
    getIdiomaFromSession(),
  ]);
  if (!aula) notFound();

  const video           = parseVideoUrl(aula.videoUrl);
  const pdfFile         = aula.files.find((f) => f.fileType?.toLowerCase().includes("pdf"));
  const showThumbSlot   = !video.embedUrl && (!!aula.thumbnailUrl || !!pdfFile);
  const completedCount  = aula.allLessons.filter((l) => l.completed).length;

  return (
    // Break out of page-container's padding so layout can use full width
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -my-6 lg:-my-8 flex items-start">

      {/* ─── Main content ──────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="space-y-6 max-w-3xl mx-auto">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-content-muted flex-wrap">
            <Link href={`/student/campos/${aula.course.fieldSlug}`}
              className="hover:text-content-primary transition-colors"
            >
              {aula.course.fieldName}
            </Link>
            <span>/</span>
            <Link href={`/student/cursos/${aula.course.id}`}
              className="hover:text-content-primary transition-colors truncate max-w-[140px] sm:max-w-none"
            >
              {aula.course.title}
            </Link>
            <span>/</span>
            <span className="text-content-secondary truncate max-w-[120px] sm:max-w-none">
              {aula.module.title}
            </span>
          </nav>

          {/* ── Drip countdown — aula ainda bloqueada ──────────────── */}
          {aula.isDripLocked && aula.dripReleaseDate ? (
            <DripCountdown releaseDate={aula.dripReleaseDate} idioma={idioma} />
          ) : video.embedUrl ? (
            <VideoPlayer videoUrl={aula.videoUrl} title={aula.title} />
          ) : showThumbSlot ? (
            <div className="w-full aspect-video rounded-xl overflow-hidden border border-border-subtle relative">
              {/* Thumbnail image — shown when admin set one */}
              {aula.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={aula.thumbnailUrl}
                  alt={aula.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                /* Fallback when no thumbnail but there is a PDF file */
                <div className="w-full h-full bg-surface-elevated flex items-center justify-center">
                  <FileText size={48} className="text-danger/70" />
                </div>
              )}

              {/* PDF action buttons overlay — only when a PDF file is attached */}
              {pdfFile && (
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6"
                  style={{ background: aula.thumbnailUrl
                    ? "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)"
                    : undefined
                  }}
                >
                  <p className={`text-sm font-semibold text-center leading-snug ${aula.thumbnailUrl ? "text-white drop-shadow" : "text-content-secondary"}`}>
                    {aula.title}
                  </p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <a href={pdfFile.fileUrl} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary/90 transition-colors shadow-md"
                    >
                      <FileText size={14} /> Abrir PDF
                    </a>
                    <a href={pdfFile.fileUrl} download
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/40 backdrop-blur-sm border border-white/20 text-white text-sm font-medium hover:bg-black/60 transition-colors"
                    >
                      <Download size={14} /> Baixar
                    </a>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <VideoPlayer videoUrl={null} title={aula.title} />
          )}

          {/* ── Lesson info ─────────────────────────────────────────── */}
          <div className="space-y-3">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral" size="sm">{aula.module.title}</Badge>
              {aula.isFree && <Badge variant="success" size="sm">Gratuita</Badge>}
              {aula.duration && (
                <span className="flex items-center gap-1 text-xs text-content-muted">
                  <Clock size={11} /> {formatDuration(aula.duration)}
                </span>
              )}
            </div>
            {/* Título ocupa largura toda */}
            <h1 className="text-xl sm:text-2xl font-bold text-content-primary leading-snug w-full">{aula.title}</h1>
            {/* Botão abaixo do título */}
            {!aula.isDripLocked && (
              <div className="flex">
                <MarkCompleteButton aulaId={aula.id} completed={aula.completed} />
              </div>
            )}

            {aula.description && (
              <p className="text-sm text-content-secondary leading-relaxed whitespace-pre-wrap">{aula.description}</p>
            )}
          </div>

          {/* ── Materials ────────────────────────────────────────────── */}
          {aula.files.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-content-primary">
                Materiais ({aula.files.length})
              </h3>
              <div className="space-y-2">
                {aula.files.map((file) => {
                  const isPdf = file.fileType?.toLowerCase().includes("pdf");
                  return isPdf ? (
                    <PdfViewer key={file.id} pdfUrl={file.fileUrl} name={file.name} />
                  ) : (
                    <div key={file.id}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-elevated border border-border-subtle"
                    >
                      <FileIcon type={file.fileType} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-content-primary truncate">{file.name}</p>
                        {file.fileType && (
                          <p className="text-xs text-content-muted uppercase">{file.fileType}</p>
                        )}
                      </div>
                      <a href={file.fileUrl} download target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-overlay hover:bg-surface-hover text-xs font-medium text-content-secondary hover:text-content-primary transition-colors shrink-0"
                      >
                        <Download size={12} /> Baixar
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Prev / Next ─────────────────────────────────────────── */}
          <div className="flex items-center gap-2 pt-2 pb-8">
            {aula.prevLesson ? (
              <Link href={`/student/aula/${aula.prevLesson.id}`}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle hover:border-border-default hover:bg-surface-hover transition-all group max-w-[48%]"
              >
                <ChevronLeft size={15} className="text-content-muted shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-content-muted">Anterior</p>
                  <p className="text-xs font-medium text-content-secondary group-hover:text-content-primary transition-colors truncate">
                    {aula.prevLesson.title}
                  </p>
                </div>
              </Link>
            ) : <div />}

            <div className="flex-1" />

            {aula.nextLesson ? (
              <Link href={`/student/aula/${aula.nextLesson.id}`}
                className="flex items-center justify-end gap-2 px-3 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle hover:border-primary/30 hover:bg-surface-hover transition-all text-right group max-w-[48%]"
              >
                <div className="min-w-0">
                  <p className="text-[10px] text-content-muted">Próxima</p>
                  <p className="text-xs font-medium text-content-secondary group-hover:text-primary transition-colors truncate">
                    {aula.nextLesson.title}
                  </p>
                </div>
                <ChevronRight size={15} className="text-content-muted group-hover:text-primary transition-colors shrink-0" />
              </Link>
            ) : <div />}
          </div>

          {/* ── Comentários — só visíveis quando aula liberada ──────── */}
          {!aula.isDripLocked && (
            <LessonComments
              lessonId={params.id}
              comments={comments}
              idioma={idioma}
            />
          )}

          {/* Mobile lesson list */}
          <div className="block lg:hidden border-t border-border-subtle pt-6 pb-8">
            <LessonSidebar
              courseTitle={aula.course.title}
              courseId={aula.course.id}
              totalLessons={aula.allLessons.length}
              completedCount={completedCount}
              lessons={aula.allLessons}
            />
          </div>
        </div>
      </div>

      {/* ─── Lesson sidebar — desktop only ─────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-80 xl:w-96 shrink-0 sticky top-0 h-[calc(100vh-64px)] overflow-hidden border-l border-border-subtle bg-surface-raised">
        <LessonSidebar
          courseTitle={aula.course.title}
          courseId={aula.course.id}
          totalLessons={aula.allLessons.length}
          completedCount={completedCount}
          lessons={aula.allLessons}
        />
      </aside>
    </div>
  );
}
