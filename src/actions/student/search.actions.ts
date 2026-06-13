"use server";

import { prisma } from "@/lib/db/prisma";
import { requireStudent } from "./_auth";

export async function searchStudentContent(query: string) {
  if (!query.trim() || query.trim().length < 2) return { courses: [], lessons: [] };

  const { id: studentId } = await requireStudent();
  const q = query.trim().toLowerCase();

  // Cursos com acesso activo
  const courseAccess = await prisma.studentCourseAccess.findMany({
    where: { studentId, isActive: true },
    select: { courseId: true },
  });
  const courseIds = courseAccess.map((a) => a.courseId);

  if (courseIds.length === 0) return { courses: [], lessons: [] };

  // Pesquisar cursos
  const courses = await prisma.course.findMany({
    where: {
      id:          { in: courseIds },
      isActive:    true,
      isPublished: true,
      OR: [
        { title:       { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true, title: true, description: true, imageUrl: true,
      field: { select: { name: true } },
    },
    take: 10,
  });

  // Pesquisar aulas
  const lessons = await prisma.lesson.findMany({
    where: {
      isPublished: true,
      module: {
        isPublished: true,
        course: { id: { in: courseIds }, isActive: true, isPublished: true },
      },
      OR: [
        { title:       { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    },
    select: {
      id: true, title: true, description: true,
      module: {
        select: {
          title:  true,
          course: { select: { id: true, title: true, field: { select: { name: true } } } },
        },
      },
    },
    take: 20,
  });

  return {
    courses: courses.map((c) => ({
      id:          c.id,
      title:       c.title,
      description: c.description,
      imageUrl:    c.imageUrl,
      fieldName:   c.field.name,
      href:        `/student/cursos/${c.id}`,
    })),
    lessons: lessons.map((l) => ({
      id:          l.id,
      title:       l.title,
      description: l.description,
      courseTitle: l.module.course.title,
      moduleTitle: l.module.title,
      fieldName:   l.module.course.field.name,
      href:        `/student/aula/${l.id}`,
    })),
  };
}
