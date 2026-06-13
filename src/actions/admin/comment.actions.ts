"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin, type ActionResult } from "./_auth";

// ── Listar comentários pendentes ──────────────────────────────────────────────

export async function getPendingComments() {
  await requireAdmin();
  return prisma.lessonComment.findMany({
    where:   { status: "PENDING" },
    include: {
      lesson:  { select: { id: true, title: true, module: { select: { course: { select: { title: true } } } } } },
      student: { include: { profile: { select: { firstName: true, lastName: true } } } },
    },
    orderBy: { createdAt: "asc" },
  });
}

// ── Listar todos os comentários (com filtro) ──────────────────────────────────

export async function getAllComments(status?: "PENDING" | "APPROVED" | "REJECTED") {
  await requireAdmin();
  return prisma.lessonComment.findMany({
    where:   status ? { status } : undefined,
    include: {
      lesson:  { select: { id: true, title: true, module: { select: { course: { select: { title: true } } } } } },
      student: { include: { profile: { select: { firstName: true, lastName: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take:    200,
  });
}

// ── Aprovar comentário ────────────────────────────────────────────────────────

export async function approveComment(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.lessonComment.update({ where: { id }, data: { status: "APPROVED" } });
    revalidatePath("/admin/comentarios");
    return { success: true, data: undefined, message: "Comentário aprovado." };
  } catch {
    return { success: false, error: "Erro ao aprovar." };
  }
}

// ── Reprovar / deletar comentário ─────────────────────────────────────────────

export async function rejectComment(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.lessonComment.delete({ where: { id } });
    revalidatePath("/admin/comentarios");
    return { success: true, data: undefined, message: "Comentário removido." };
  } catch {
    return { success: false, error: "Erro ao remover." };
  }
}

// ── Responder comentário (aprova automaticamente) ─────────────────────────────

const ReplySchema = z.object({
  id:    z.string().min(1),
  reply: z.string().min(1, "Escreva uma resposta.").max(2000),
});

export async function replyComment(input: { id: string; reply: string }): Promise<ActionResult> {
  try {
    await requireAdmin();
    const data = ReplySchema.parse(input);
    await prisma.lessonComment.update({
      where: { id: data.id },
      data:  { status: "APPROVED", adminReply: data.reply, repliedAt: new Date() },
    });
    revalidatePath("/admin/comentarios");
    return { success: true, data: undefined, message: "Resposta enviada e comentário aprovado." };
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    return { success: false, error: "Erro ao responder." };
  }
}
