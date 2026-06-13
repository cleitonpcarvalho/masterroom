"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

const ModuloSchema = z.object({
  courseId:    z.string().min(1, "Curso obrigatório"),
  title:       z.string().min(2, "Título deve ter pelo menos 2 caracteres"),
  description: z.string().optional().nullable(),
  sortOrder:   z.coerce.number().default(0),
  isPublished: z.boolean().default(false),
});

export type ModuloInput = z.infer<typeof ModuloSchema>;

export type ModuloData = {
  id: string; courseId: string; title: string; description: string | null;
  sortOrder: number; isPublished: boolean;
};

export async function createModulo(input: ModuloInput): Promise<ActionResult<ModuloData>> {
  try {
    await requireAdmin();
    const data = ModuloSchema.parse(input);

    // sortOrder = max + 1
    const maxOrder = await prisma.module.aggregate({
      where:   { courseId: data.courseId },
      _max:    { sortOrder: true },
    });

    const modulo = await prisma.module.create({
      data: {
        courseId:    data.courseId,
        title:       data.title,
        description: data.description ?? null,
        sortOrder:   (maxOrder._max.sortOrder ?? -1) + 1,
        isPublished: data.isPublished,
      },
    });

    revalidatePath(`/admin/cursos/${data.courseId}`);
    return {
      success: true,
      data: {
        id:          modulo.id,
        courseId:    modulo.courseId,
        title:       modulo.title,
        description: modulo.description,
        sortOrder:   modulo.sortOrder,
        isPublished: modulo.isPublished,
      },
      message: "Módulo criado.",
    };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao criar módulo." };
  }
}

export async function updateModulo(id: string, input: Partial<ModuloInput>): Promise<ActionResult<ModuloData>> {
  try {
    await requireAdmin();
    const modulo = await prisma.module.update({ where: { id }, data: input });
    revalidatePath(`/admin/cursos/${modulo.courseId}`);
    return {
      success: true,
      data: {
        id:          modulo.id,
        courseId:    modulo.courseId,
        title:       modulo.title,
        description: modulo.description,
        sortOrder:   modulo.sortOrder,
        isPublished: modulo.isPublished,
      },
      message: "Módulo atualizado.",
    };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar módulo." };
  }
}

export async function deleteModulo(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const lessonCount = await prisma.lesson.count({ where: { moduleId: id } });
    if (lessonCount > 0) {
      return {
        success: false,
        error: `Este módulo possui ${lessonCount} aula(s) ativa(s). Remova as aulas antes de deletar.`,
      };
    }

    const modulo = await prisma.module.findUniqueOrThrow({ where: { id } });
    await prisma.module.delete({ where: { id } });
    revalidatePath(`/admin/cursos/${modulo.courseId}`);
    return { success: true, data: undefined, message: "Módulo deletado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao deletar módulo." };
  }
}

export async function reorderModulos(
  courseId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.module.update({ where: { id }, data: { sortOrder: index } })
      )
    );
    revalidatePath(`/admin/cursos/${courseId}`);
    return { success: true, data: undefined };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao reordenar módulos." };
  }
}
