"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

const UpdateSchema = z.object({
  title:     z.string().min(1, "Título obrigatório.").max(200),
  body:      z.string().max(2000).optional(),
  imageUrl:  z.string().url("URL inválida.").optional().or(z.literal("")),
  linkUrl:   z.string().url("URL inválida.").optional().or(z.literal("")),
  isActive:  z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  publishAt: z.string().datetime().optional(), // ISO string from client
});

export type UpdateInput = z.infer<typeof UpdateSchema>;

function revalidate(appId: string) {
  revalidatePath(`/admin/aplicativos/${appId}`);
}

export async function getAppUpdates(appId: string) {
  await requireAdmin();
  return prisma.appUpdate.findMany({
    where:   { appId },
    orderBy: [{ sortOrder: "asc" }, { publishAt: "desc" }],
  });
}

export async function createAppUpdate(appId: string, input: UpdateInput): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const data = UpdateSchema.parse(input);
    const update = await prisma.appUpdate.create({
      data: {
        appId,
        title:     data.title,
        body:      data.body      || null,
        imageUrl:  data.imageUrl  || null,
        linkUrl:   data.linkUrl   || null,
        isActive:  data.isActive,
        sortOrder: data.sortOrder,
        publishAt: data.publishAt ? new Date(data.publishAt) : new Date(),
      },
    });
    revalidate(appId);
    return { success: true, data: { id: update.id } };
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    return { success: false, error: "Erro ao criar." };
  }
}

export async function updateAppUpdate(id: string, appId: string, input: UpdateInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const data = UpdateSchema.parse(input);
    await prisma.appUpdate.update({
      where: { id },
      data:  {
        title:     data.title,
        body:      data.body      || null,
        imageUrl:  data.imageUrl  || null,
        linkUrl:   data.linkUrl   || null,
        isActive:  data.isActive,
        sortOrder: data.sortOrder,
        publishAt: data.publishAt ? new Date(data.publishAt) : undefined,
      },
    });
    revalidate(appId);
    return { success: true, data: undefined };
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    return { success: false, error: "Erro ao atualizar." };
  }
}

export async function deleteAppUpdate(id: string, appId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.appUpdate.delete({ where: { id } });
    revalidate(appId);
    return { success: true, data: undefined };
  } catch {
    return { success: false, error: "Erro ao remover." };
  }
}
