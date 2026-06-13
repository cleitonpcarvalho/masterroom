"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

// ── Schema ────────────────────────────────────────────────────────────────────

const CursoSchema = z.object({
  fieldId:      z.string().min(1, "Selecione um campo"),
  title:        z.string().min(2, "Título deve ter pelo menos 2 caracteres"),
  slug:         z.string().min(2).regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  description:  z.string().optional().nullable(),
  imageUrl:     z.string().url("URL inválida").optional().nullable().or(z.literal("")),
  thumbnailUrl: z.string().url("URL inválida").optional().nullable().or(z.literal("")),
  checkoutUrl:   z.string().url("URL inválida").optional().nullable().or(z.literal("")),
  stripePriceId: z.string().optional().nullable().or(z.literal("")),
  level:        z.coerce.number().min(1).max(20).default(1),
  sortOrder:    z.coerce.number().default(0),
  isPublished:  z.boolean().default(false),
  isActive:     z.boolean().default(true),
});

export type CursoInput = z.infer<typeof CursoSchema>;

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getCursos() {
  await requireAdmin();
  return prisma.course.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      field: true,
      _count: { select: { modules: true } },
    },
  });
}

export async function getCursoById(id: string) {
  await requireAdmin();
  return prisma.course.findUnique({
    where: { id },
    include: {
      field: true,
      modules: {
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            orderBy: { sortOrder: "asc" },
            include: {
              files:  { orderBy: { sortOrder: "asc" } },
              _count: { select: { files: true } },
            },
          },
          _count: { select: { lessons: true } },
        },
      },
      assetLinks: { orderBy: { sortOrder: "asc" } },
    },
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function createCurso(input: CursoInput): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const data = CursoSchema.parse(input);

    const exists = await prisma.course.findUnique({ where: { slug: data.slug } });
    if (exists) return { success: false, error: "Já existe um curso com este slug." };

    const curso = await prisma.course.create({
      data: {
        fieldId:      data.fieldId,
        title:        data.title,
        slug:         data.slug,
        description:  data.description ?? null,
        imageUrl:     data.imageUrl || null,
        thumbnailUrl: data.thumbnailUrl || null,
        checkoutUrl:   (data as { checkoutUrl?: string | null }).checkoutUrl || null,
        stripePriceId: (data as { stripePriceId?: string | null }).stripePriceId || null,
        level:        data.level,
        sortOrder:    data.sortOrder,
        isPublished:  data.isPublished,
        isActive:     data.isActive,
      },
    });

    revalidatePath("/admin/cursos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: { id: curso.id }, message: "Curso criado com sucesso." };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao criar curso." };
  }
}

export async function updateCurso(id: string, input: Partial<CursoInput>): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (input.slug) {
      const exists = await prisma.course.findFirst({
        where: { slug: input.slug, NOT: { id } },
      });
      if (exists) return { success: false, error: "Já existe um curso com este slug." };
    }

    const { fieldId, ...rest } = input as CursoInput & { fieldId?: string };
    await prisma.course.update({
      where: { id },
      data: {
        ...rest,
        stripePriceId: (rest.stripePriceId as string) || null,
        checkoutUrl:   (rest.checkoutUrl  as string) || null,
        ...(fieldId ? { field: { connect: { id: fieldId } } } : {}),
      },
    });
    revalidatePath("/admin/cursos");
    revalidatePath(`/admin/cursos/${id}`);
    return { success: true, data: undefined, message: "Curso atualizado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar curso." };
  }
}

export async function deleteCurso(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.course.delete({ where: { id } });
    revalidatePath("/admin/cursos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: undefined, message: "Curso deletado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao deletar curso." };
  }
}

export async function duplicateCurso(id: string): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const original = await prisma.course.findUniqueOrThrow({
      where: { id },
      include: {
        modules: {
          include: { lessons: { include: { files: true } } },
        },
      },
    });

    const newSlug = `${original.slug}-copia-${Date.now().toString(36)}`;

    const copy = await prisma.course.create({
      data: {
        fieldId:      original.fieldId,
        title:        `${original.title} (cópia)`,
        slug:         newSlug,
        description:  original.description,
        imageUrl:     original.imageUrl,
        thumbnailUrl: original.thumbnailUrl,
        level:        original.level,
        isPublished:  false,
        isActive:     false,
        sortOrder:    original.sortOrder + 1,
      },
    });

    // Deep copy modules + lessons
    for (const mod of original.modules) {
      const newMod = await prisma.module.create({
        data: {
          courseId:    copy.id,
          title:       mod.title,
          description: mod.description,
          sortOrder:   mod.sortOrder,
          isPublished: false,
        },
      });

      for (const lesson of mod.lessons) {
        const newLesson = await prisma.lesson.create({
          data: {
            moduleId:    newMod.id,
            title:       lesson.title,
            description: lesson.description,
            videoUrl:    lesson.videoUrl,
            duration:    lesson.duration,
            sortOrder:   lesson.sortOrder,
            isPublished: false,
            isFree:      lesson.isFree,
          },
        });

        for (const file of lesson.files) {
          await prisma.lessonFile.create({
            data: {
              lessonId:  newLesson.id,
              name:      file.name,
              fileUrl:   file.fileUrl,
              fileType:  file.fileType,
              sizeBytes: file.sizeBytes,
              sortOrder: file.sortOrder,
            },
          });
        }
      }
    }

    revalidatePath("/admin/cursos");
    return { success: true, data: { id: copy.id }, message: "Curso duplicado com sucesso." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao duplicar curso." };
  }
}
