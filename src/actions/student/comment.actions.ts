"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { prisma } from "@/lib/db/prisma";

// ── Tipos ─────────────────────────────────────────────────────────────────────

export type CommentResult<T = undefined> =
  | { success: true;  data: T;    message?: string }
  | { success: false; error: string };

// ── Criar comentário ──────────────────────────────────────────────────────────

const CommentSchema = z.object({
  lessonId: z.string().min(1),
  content:  z.string().min(1, "Escreva algo antes de enviar.").max(2000, "Máximo 2000 caracteres."),
});

export async function createComment(input: { lessonId: string; content: string }): Promise<CommentResult<{ id: string }>> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || session.user.role !== "STUDENT") {
      return { success: false, error: "Não autorizado." };
    }

    const data = CommentSchema.parse(input);

    // Verifica se o aluno tem acesso à aula
    const lesson = await prisma.lesson.findUnique({
      where:   { id: data.lessonId },
      include: { module: { include: { course: { include: { studentAccess: { where: { studentId: session.user.id, isActive: true } } } } } } },
    });

    if (!lesson) return { success: false, error: "Aula não encontrada." };

    const comment = await prisma.lessonComment.create({
      data: {
        lessonId:  data.lessonId,
        studentId: session.user.id,
        content:   data.content,
        status:    "PENDING",
      },
    });

    revalidatePath(`/student/aula/${data.lessonId}`);
    return { success: true, data: { id: comment.id }, message: "Comentário enviado para aprovação." };
  } catch (e) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    return { success: false, error: "Erro ao enviar comentário." };
  }
}

// ── Buscar comentários da aula (para o aluno) ─────────────────────────────────

export async function getLessonComments(lessonId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return [];

  const studentId = session.user.id;

  // Busca aprovados + os próprios pendentes do aluno
  const comments = await prisma.lessonComment.findMany({
    where: {
      lessonId,
      OR: [
        { status: "APPROVED" },
        { studentId, status: "PENDING" },
      ],
    },
    include: {
      student: {
        include: {
          profile: { select: { firstName: true, lastName: true } },
          avatar:  { select: { url: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return comments.map((c) => ({
    id:         c.id,
    content:    c.content,
    status:     c.status,
    adminReply: c.adminReply,
    repliedAt:  c.repliedAt,
    createdAt:  c.createdAt,
    isOwn:      c.studentId === studentId,
    student: {
      name:      `${c.student.profile?.firstName ?? ""} ${c.student.profile?.lastName ?? ""}`.trim() || "Aluno",
      avatarUrl: c.student.avatar?.url ?? null,
    },
  }));
}
