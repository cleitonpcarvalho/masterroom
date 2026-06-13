"use server";

import { prisma } from "@/lib/db/prisma";
import type { Idioma } from "./translations";

/**
 * Detecta o idioma do aluno com base nos campos/campus que ele tem acesso.
 * Regra: usa o idioma do primeiro campo ativo encontrado.
 * Se não tiver nenhum campo, retorna PT como padrão.
 */
export async function getStudentIdioma(studentId: string): Promise<Idioma> {
  const access = await prisma.studentFieldAccess.findFirst({
    where:   { studentId, isActive: true },
    include: { field: { select: { idioma: true } } },
    orderBy: { grantedAt: "asc" },
  });

  return (access?.field?.idioma as Idioma) ?? "PT";
}

/**
 * Detecta o idioma a partir de um curso específico.
 */
export async function getCourseIdioma(courseId: string): Promise<Idioma> {
  const course = await prisma.course.findUnique({
    where:   { id: courseId },
    include: { field: { select: { idioma: true } } },
  });

  return (course?.field?.idioma as Idioma) ?? "PT";
}

/**
 * Detecta o idioma a partir de uma aula específica.
 */
export async function getLessonIdioma(lessonId: string): Promise<Idioma> {
  const lesson = await prisma.lesson.findUnique({
    where:   { id: lessonId },
    include: {
      module: {
        include: {
          course: {
            include: { field: { select: { idioma: true } } },
          },
        },
      },
    },
  });

  return (lesson?.module?.course?.field?.idioma as Idioma) ?? "PT";
}
