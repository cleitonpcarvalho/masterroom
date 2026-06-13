"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

const optionalUrl = z.string().url("URL inválida").optional().nullable().or(z.literal(""));

const AulaSchema = z.object({
  moduleId:         z.string().min(1, "Módulo obrigatório"),
  title:            z.string().min(2, "Título deve ter pelo menos 2 caracteres"),
  description:      z.string().optional().nullable(),
  thumbnailUrl:     optionalUrl,
  youtubeUrl:       optionalUrl,
  vimeoUrl:         optionalUrl,
  pdfUrl:           optionalUrl,
  duration:         z.coerce.number().optional().nullable(),
  sortOrder:        z.coerce.number().default(0),
  isPublished:      z.boolean().default(false),
  isFree:           z.boolean().default(false),
  releaseAfterDays: z.coerce.number().int().min(0).default(0),
});

const AulaFileSchema = z.object({
  lessonId:  z.string(),
  name:      z.string().min(1, "Nome obrigatório"),
  fileUrl:   z.string().url("URL inválida"),
  fileType:  z.string().optional().nullable(),
  sizeBytes: z.coerce.number().optional().nullable(),
  sortOrder: z.coerce.number().default(0),
});

export type AulaInput     = z.infer<typeof AulaSchema>;
export type AulaFileInput = z.infer<typeof AulaFileSchema>;

export type AulaData = {
  id: string; moduleId: string; title: string; description: string | null;
  videoUrl: string | null; thumbnailUrl: string | null;
  duration: number | null; isPublished: boolean; isFree: boolean;
  releaseAfterDays: number;
};

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getAulaById(id: string) {
  await requireAdmin();
  return prisma.lesson.findUnique({
    where: { id },
    include: {
      files: { orderBy: { sortOrder: "asc" } },
      module: { include: { course: true } },
    },
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function createAula(input: AulaInput): Promise<ActionResult<AulaData>> {
  try {
    await requireAdmin();
    const data = AulaSchema.parse(input);

    const maxOrder = await prisma.lesson.aggregate({
      where: { moduleId: data.moduleId },
      _max:  { sortOrder: true },
    });

    const aula = await prisma.lesson.create({
      data: {
        moduleId:     data.moduleId,
        title:        data.title,
        description:  data.description ?? null,
        videoUrl:     data.youtubeUrl || data.vimeoUrl || null,
        thumbnailUrl: data.thumbnailUrl || null,
        duration:     data.duration ?? null,
        sortOrder:        (maxOrder._max.sortOrder ?? -1) + 1,
        isPublished:      data.isPublished,
        isFree:           data.isFree,
        releaseAfterDays: data.releaseAfterDays,
      },
    });

    const modulo = await prisma.module.findUniqueOrThrow({
      where: { id: data.moduleId },
      select: { courseId: true },
    });

    revalidatePath(`/admin/cursos/${modulo.courseId}`);
    return {
      success: true,
      data: {
        id:               aula.id,
        moduleId:         aula.moduleId,
        title:            aula.title,
        description:      aula.description,
        videoUrl:         aula.videoUrl,
        thumbnailUrl:     aula.thumbnailUrl,
        duration:         aula.duration,
        isPublished:      aula.isPublished,
        isFree:           aula.isFree,
        releaseAfterDays: aula.releaseAfterDays,
      },
      message: "Aula criada.",
    };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao criar aula." };
  }
}

export async function updateAula(id: string, input: Partial<AulaInput>): Promise<ActionResult<AulaData>> {
  try {
    await requireAdmin();

    const update: Record<string, unknown> = { ...input };
    // Merge YouTube / Vimeo into the single videoUrl DB column
    if ("youtubeUrl" in input || "vimeoUrl" in input) {
      update.videoUrl = input.youtubeUrl || input.vimeoUrl || null;
    }
    // These are form-only fields — not DB columns
    delete update.youtubeUrl;
    delete update.vimeoUrl;
    delete update.pdfUrl;   // PDF is handled via LessonFile, not a Lesson column
    delete update.sortOrder; // never overwrite sortOrder on edit
    // Normalise thumbnail: empty string → null
    if ("thumbnailUrl" in update) {
      update.thumbnailUrl = update.thumbnailUrl || null;
    }

    const aula = await prisma.lesson.update({ where: { id }, data: update });
    const modulo = await prisma.module.findUniqueOrThrow({
      where: { id: aula.moduleId },
      select: { courseId: true },
    });

    revalidatePath(`/admin/cursos/${modulo.courseId}`);
    return {
      success: true,
      data: {
        id:               aula.id,
        moduleId:         aula.moduleId,
        title:            aula.title,
        description:      aula.description,
        videoUrl:         aula.videoUrl,
        thumbnailUrl:     aula.thumbnailUrl,
        duration:         aula.duration,
        isPublished:      aula.isPublished,
        isFree:           aula.isFree,
        releaseAfterDays: aula.releaseAfterDays,
      },
      message: "Aula atualizada.",
    };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar aula." };
  }
}

export async function deleteAula(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const aula = await prisma.lesson.findUniqueOrThrow({
      where: { id },
      include: { module: true },
    });

    await prisma.lesson.delete({ where: { id } });
    revalidatePath(`/admin/cursos/${aula.module.courseId}`);
    return { success: true, data: undefined, message: "Aula deletada." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao deletar aula." };
  }
}

export async function moveAula(
  lessonId: string,
  targetModuleId: string,
  sortOrder: number
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const aula = await prisma.lesson.findUniqueOrThrow({
      where:   { id: lessonId },
      include: { module: true },
    });

    await prisma.lesson.update({
      where: { id: lessonId },
      data:  { moduleId: targetModuleId, sortOrder },
    });

    const targetModule = await prisma.module.findUniqueOrThrow({
      where: { id: targetModuleId },
    });

    revalidatePath(`/admin/cursos/${aula.module.courseId}`);
    if (aula.module.courseId !== targetModule.courseId) {
      revalidatePath(`/admin/cursos/${targetModule.courseId}`);
    }

    return { success: true, data: undefined, message: "Aula movida." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao mover aula." };
  }
}

export async function reorderAulas(
  moduleId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.lesson.update({ where: { id }, data: { sortOrder: index } })
      )
    );

    const modulo = await prisma.module.findUniqueOrThrow({
      where:  { id: moduleId },
      select: { courseId: true },
    });

    revalidatePath(`/admin/cursos/${modulo.courseId}`);
    return { success: true, data: undefined };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao reordenar aulas." };
  }
}

// ── Files ─────────────────────────────────────────────────────────────────────

export async function addAulaFile(input: AulaFileInput): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const data = AulaFileSchema.parse(input);

    const file = await prisma.lessonFile.create({
      data: {
        lessonId:  data.lessonId,
        name:      data.name,
        fileUrl:   data.fileUrl,
        fileType:  data.fileType ?? null,
        sizeBytes: data.sizeBytes ?? null,
        sortOrder: data.sortOrder,
      },
    });

    return { success: true, data: { id: file.id } };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao adicionar arquivo." };
  }
}

export async function deleteAulaFile(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.lessonFile.delete({ where: { id } });
    return { success: true, data: undefined };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao remover arquivo." };
  }
}

// ── Batch reorder across modules ──────────────────────────────────────────────

export async function reorderAulasMultiModulo(
  courseId: string,
  updates: Array<{ id: string; moduleId: string; sortOrder: number }>
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.$transaction(
      updates.map(({ id, moduleId, sortOrder }) =>
        prisma.lesson.update({ where: { id }, data: { moduleId, sortOrder } })
      )
    );
    revalidatePath(`/admin/cursos/${courseId}`);
    return { success: true, data: undefined };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao reordenar aulas." };
  }
}
