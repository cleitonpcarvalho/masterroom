"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

// ── Schemas ──────────────────────────────────────────────────────────────────

const CampoSchema = z.object({
  name:        z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  slug:        z.string().min(2).regex(/^[a-z0-9-]+$/, "Apenas letras minúsculas, números e hífens"),
  description: z.string().optional().nullable(),
  imageUrl:    z.string().url("URL inválida").optional().nullable().or(z.literal("")),
  maxLevels:   z.coerce.number().min(1).max(20).default(20),
  sortOrder:   z.coerce.number().default(0),
  isActive:    z.boolean().default(true),
  idioma:      z.enum(["PT", "ES"]).default("PT"),
});

export type CampoInput = z.infer<typeof CampoSchema>;

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getCampos() {
  await requireAdmin();
  return prisma.field.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { courses: true } } },
  });
}

export async function getCampoById(id: string) {
  await requireAdmin();
  return prisma.field.findUnique({
    where: { id },
    include: { _count: { select: { courses: true } } },
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function createCampo(input: CampoInput): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const data = CampoSchema.parse(input);

    const exists = await prisma.field.findUnique({ where: { slug: data.slug } });
    if (exists) return { success: false, error: "Já existe um campo com este slug." };

    const campo = await prisma.field.create({
      data: {
        name:        data.name,
        slug:        data.slug,
        description: data.description ?? null,
        imageUrl:    data.imageUrl || null,
        maxLevels:   data.maxLevels,
        sortOrder:   data.sortOrder,
        isActive:    data.isActive,
        idioma:      data.idioma,
      },
    });

    revalidatePath("/admin/campos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: { id: campo.id }, message: "Campo criado com sucesso." };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro inesperado." };
  }
}

export async function updateCampo(id: string, input: Partial<CampoInput>): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (input.slug) {
      const exists = await prisma.field.findFirst({
        where: { slug: input.slug, NOT: { id } },
      });
      if (exists) return { success: false, error: "Já existe um campo com este slug." };
    }

    await prisma.field.update({ where: { id }, data: input });
    revalidatePath("/admin/campos");
    revalidatePath("/admin/cursos");
    return { success: true, data: undefined, message: "Campo atualizado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar campo." };
  }
}

export async function deleteCampo(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    const courseCount = await prisma.course.count({ where: { fieldId: id } });
    if (courseCount > 0) {
      return {
        success: false,
        error: `Este campo possui ${courseCount} curso(s) vinculado(s). Remova ou mova os cursos antes de deletar.`,
      };
    }

    await prisma.field.delete({ where: { id } });
    revalidatePath("/admin/campos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: undefined, message: "Campo deletado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao deletar campo." };
  }
}

export async function duplicateCampo(id: string): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();

    const original = await prisma.field.findUniqueOrThrow({ where: { id } });
    const newSlug  = `${original.slug}-copia-${Date.now().toString(36)}`;

    const copy = await prisma.field.create({
      data: {
        name:        `${original.name} (cópia)`,
        slug:        newSlug,
        description: original.description,
        imageUrl:    original.imageUrl,
        maxLevels:   original.maxLevels,
        isActive:    false,
        sortOrder:   original.sortOrder + 1,
      },
    });

    revalidatePath("/admin/campos");
    return { success: true, data: { id: copy.id }, message: "Campo duplicado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao duplicar." };
  }
}
