"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

const INCLUDE = {
  student: {
    include: {
      profile: { select: { firstName: true, lastName: true } },
      avatar:  { select: { url: true } },
    },
  },
  app: { select: { id: true, name: true } },
} as const;

export type CommunityPostItem = Awaited<ReturnType<typeof getCommunityPosts>>[number];

export async function getCommunityPosts(status?: "PENDING" | "APPROVED" | "REJECTED") {
  await requireAdmin();
  return prisma.appCommunityPost.findMany({
    where:   status ? { status } : undefined,
    include: INCLUDE,
    orderBy: { createdAt: "desc" },
    take:    300,
  });
}

export async function approveCommunityPost(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.appCommunityPost.update({ where: { id }, data: { status: "APPROVED" } });
    revalidatePath("/admin/comentarios");
    return { success: true, data: undefined, message: "Publicação aprovada." };
  } catch {
    return { success: false, error: "Erro ao aprovar." };
  }
}

export async function rejectCommunityPost(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.appCommunityPost.update({ where: { id }, data: { status: "REJECTED" } });
    revalidatePath("/admin/comentarios");
    return { success: true, data: undefined, message: "Publicação rejeitada." };
  } catch {
    return { success: false, error: "Erro ao rejeitar." };
  }
}
