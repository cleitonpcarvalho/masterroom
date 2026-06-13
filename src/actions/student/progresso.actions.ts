"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireStudent, type StudentActionResult } from "./_auth";

export async function marcarAulaCompleta(
  aulaId: string
): Promise<StudentActionResult<{ completed: boolean }>> {
  try {
    const { id: studentId } = await requireStudent();

    // Verify student has access to this lesson
    const lesson = await prisma.lesson.findUnique({
      where:   { id: aulaId },
      include: { module: { include: { course: true } } },
    });

    if (!lesson) return { success: false, error: "Aula não encontrada." };

    const access = await prisma.studentFieldAccess.findFirst({
      where: { studentId, fieldId: lesson.module.course.fieldId, isActive: true },
    });

    const hasAccess = !!(access && access.currentLevel >= lesson.module.course.level);
    if (!hasAccess && !lesson.isFree) {
      return { success: false, error: "Acesso não autorizado." };
    }

    // Toggle completion
    const existing = await prisma.lessonProgress.findUnique({
      where: { studentId_lessonId: { studentId, lessonId: aulaId } },
    });

    const newCompleted = !existing?.completed;

    await prisma.lessonProgress.upsert({
      where:  { studentId_lessonId: { studentId, lessonId: aulaId } },
      create: {
        studentId,
        lessonId:   aulaId,
        completed:  newCompleted,
        completedAt: newCompleted ? new Date() : null,
      },
      update: {
        completed:   newCompleted,
        completedAt: newCompleted ? new Date() : null,
      },
    });

    revalidatePath(`/student/aula/${aulaId}`);
    revalidatePath(`/student/cursos/${lesson.module.courseId}`);

    return {
      success: true,
      data: { completed: newCompleted },
      message: newCompleted ? "Aula marcada como concluída!" : "Aula desmarcada.",
    };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao salvar progresso." };
  }
}

export async function getCursoProgress(cursoId: string) {
  const { id: studentId } = await requireStudent();

  const allLessons = await prisma.lesson.findMany({
    where: { module: { courseId: cursoId }, isPublished: true },
  });

  const completed = await prisma.lessonProgress.count({
    where: {
      studentId,
      lessonId:  { in: allLessons.map((l) => l.id) },
      completed: true,
    },
  });

  return {
    total:     allLessons.length,
    completed,
    pct:       allLessons.length > 0 ? Math.round((completed / allLessons.length) * 100) : 0,
  };
}
