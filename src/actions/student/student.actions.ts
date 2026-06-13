"use server";

import { prisma } from "@/lib/db/prisma";
import { requireStudent } from "./_auth";

// ── Dashboard ─────────────────────────────────────────────────────────────────

export async function getStudentDashboard() {
  const { id: studentId } = await requireStudent();

  const [accesses, totalCompleted, avatar, profile, totalApps] = await Promise.all([
    prisma.studentFieldAccess.findMany({
      where:   { studentId, isActive: true },
      include: {
        field: {
          include: {
            courses: {
              where:   { isPublished: true, isActive: true },
              orderBy: { sortOrder: "asc" },
              include: {
                modules: {
                  where:   { isPublished: true },
                  orderBy: { sortOrder: "asc" },
                  include: {
                    lessons: {
                      where:   { isPublished: true },
                      orderBy: { sortOrder: "asc" },
                      include: { progress: { where: { studentId } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    }),

    prisma.lessonProgress.count({ where: { studentId, completed: true } }),

    prisma.studentAvatar.findUnique({ where: { studentId } }),

    prisma.studentProfile.findUnique({ where: { studentId } }),

    prisma.studentAppAccess.count({ where: { studentId, isActive: true } }),
  ]);

  // Build campo summaries
  const campos = accesses.map((acc) => {
    const accessibleCourses = acc.field.courses.filter(
      (c) => c.level <= acc.currentLevel
    );
    const totalLessons = accessibleCourses.reduce(
      (sum, c) => sum + c.modules.reduce((s2, m) => s2 + m.lessons.length, 0),
      0
    );
    const completedLessons = accessibleCourses.reduce(
      (sum, c) =>
        sum +
        c.modules.reduce(
          (s2, m) => s2 + m.lessons.filter((l) => l.progress[0]?.completed).length,
          0
        ),
      0
    );
    return {
      id:               acc.field.id,
      name:             acc.field.name,
      slug:             acc.field.slug,
      imageUrl:         acc.field.imageUrl,
      currentLevel:     acc.currentLevel,
      maxLevels:        acc.field.maxLevels,
      accessibleCount:  accessibleCourses.length,
      totalCourses:     acc.field.courses.length,
      totalLessons,
      completedLessons,
    };
  });

  // Find a good "continue" lesson (first incomplete in first accessible course)
  let continuLesson: null | {
    aulaId:     string;
    aulaTitle:  string;
    cursoId:    string;
    cursoTitle: string;
    campoName:  string;
    moduleTitle: string;
    moduleIdx:  number;
  } = null;

  const dashCourseAccess = await prisma.studentCourseAccess.findMany({
    where:  { studentId, isActive: true },
    select: { courseId: true },
  });
  const dashUnlockedIds = new Set(dashCourseAccess.map((a) => a.courseId));

  outer: for (const acc of accesses) {
    const courses = acc.field.courses.filter((c) => dashUnlockedIds.has(c.id));
    for (const course of courses) {
      for (const mod of course.modules) {
        for (const lesson of mod.lessons) {
          if (!lesson.progress[0]?.completed) {
            continuLesson = {
              aulaId:     lesson.id,
              aulaTitle:  lesson.title,
              cursoId:    course.id,
              cursoTitle: course.title,
              campoName:  acc.field.name,
              moduleTitle: mod.title,
              moduleIdx:  mod.sortOrder + 1,
            };
            break outer;
          }
        }
      }
    }
  }

  // Stats
  const totalAccessibleCourses = dashCourseAccess.length;

  return {
    campos,
    continuLesson,
    avatarUrl:  avatar?.url ?? null,
    firstName:  profile?.firstName ?? null,
    stats: {
      campos:            campos.length,
      courses:           totalAccessibleCourses,
      completedLessons:  totalCompleted,
      apps:              totalApps,
    },
  };
}

// ── My Apps ───────────────────────────────────────────────────────────────────

export async function getMyApps() {
  const { id: studentId } = await requireStudent();
  const access = await prisma.studentAppAccess.findMany({
    where:   { studentId, isActive: true },
    include: {
      app: {
        select: {
          id: true, name: true, description: true, imageUrl: true, isActive: true,
        },
      },
    },
    orderBy: { grantedAt: "asc" },
  });
  return access
    .filter((a) => a.app.isActive)
    .map((a) => a.app);
}

// ── Campos list ───────────────────────────────────────────────────────────────

export async function getMyCampos() {
  const { id: studentId } = await requireStudent();

  const accesses = await prisma.studentFieldAccess.findMany({
    where:   { studentId, isActive: true },
    include: {
      field: {
        include: {
          courses: {
            where:   { isPublished: true, isActive: true },
            include: {
              modules: {
                where:   { isPublished: true },
                orderBy: { sortOrder: "asc" },
                include: {
                  lessons: {
                    where:   { isPublished: true },
                    orderBy: { sortOrder: "asc" },
                    include: { progress: { where: { studentId } } },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const courseAccessList = await prisma.studentCourseAccess.findMany({
    where:  { studentId, isActive: true },
    select: { courseId: true },
  });
  const unlockedIds = new Set(courseAccessList.map((a) => a.courseId));

  return accesses.map((acc) => {
    const accessible = acc.field.courses.filter((c) => unlockedIds.has(c.id));
    const totalLessons = accessible.reduce(
      (s, c) => s + c.modules.reduce((s2, m) => s2 + m.lessons.length, 0),
      0
    );
    const completedLessons = accessible.reduce(
      (s, c) =>
        s +
        c.modules.reduce(
          (s2, m) => s2 + m.lessons.filter((l) => l.progress[0]?.completed).length,
          0
        ),
      0
    );
    return {
      id:               acc.field.id,
      name:             acc.field.name,
      slug:             acc.field.slug,
      description:      acc.field.description,
      imageUrl:         acc.field.imageUrl,
      currentLevel:     acc.currentLevel,
      maxLevels:        acc.field.maxLevels,
      expiresAt:        acc.expiresAt,
      totalCourses:     acc.field.courses.length,
      accessibleCount:  accessible.length,
      totalLessons,
      completedLessons,
    };
  });
}

// ── Campo + Courses ───────────────────────────────────────────────────────────

export async function getCampoWithCourses(slug: string) {
  const { id: studentId } = await requireStudent();

  const access = await prisma.studentFieldAccess.findFirst({
    where:   { studentId, field: { slug }, isActive: true },
    include: { field: true },
  });

  if (!access) return null;

  // Cursos que o aluno comprou individualmente neste campo
  const courseAccessList = await prisma.studentCourseAccess.findMany({
    where:    { studentId, isActive: true, course: { fieldId: access.field.id } },
    select:   { courseId: true },
  });
  const unlockedCourseIds = new Set(courseAccessList.map((a) => a.courseId));

  const courses = await prisma.course.findMany({
    where:   { fieldId: access.field.id, isPublished: true, isActive: true },
    orderBy: [{ sortOrder: "asc" }, { level: "asc" }],
    include: {
      modules: {
        where:   { isPublished: true },
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            where:   { isPublished: true },
            orderBy: { sortOrder: "asc" },
            include: { progress: { where: { studentId } } },
          },
        },
      },
    },
  });

  const enriched = courses.map((c) => {
    const totalLessons     = c.modules.reduce((s, m) => s + m.lessons.length, 0);
    const completedLessons = c.modules.reduce(
      (s, m) => s + m.lessons.filter((l) => l.progress[0]?.completed).length,
      0
    );
    const isUnlocked = unlockedCourseIds.has(c.id);
    return {
      id:               c.id,
      title:            c.title,
      slug:             c.slug,
      description:      c.description,
      thumbnailUrl:     c.thumbnailUrl,
      imageUrl:         c.imageUrl,
      checkoutUrl:      c.checkoutUrl,
      level:            c.level,
      isUnlocked,
      totalLessons,
      completedLessons,
      moduleCount:      c.modules.length,
    };
  });

  const unlockedCount = enriched.filter((c) => c.isUnlocked).length;

  return {
    field: {
      id:          access.field.id,
      name:        access.field.name,
      slug:        access.field.slug,
      description: access.field.description,
      imageUrl:    access.field.imageUrl,
      maxLevels:   access.field.maxLevels,
    },
    access: {
      currentLevel: unlockedCount,
      expiresAt:    access.expiresAt,
    },
    courses: enriched,
  };
}

// ── My Courses (unlocked + locked from accessible fields) ────────────────────

export async function getMyCourses() {
  const { id: studentId } = await requireStudent();

  const accesses = await prisma.studentFieldAccess.findMany({
    where:   { studentId, isActive: true },
    include: { field: true },
  });

  if (!accesses.length) return [];

  const allCourses = await prisma.course.findMany({
    where: {
      isPublished: true,
      isActive:    true,
      field: {
        studentAccess: { some: { studentId, isActive: true } },
      },
    },
    orderBy: [{ sortOrder: "asc" }],
    include: {
      field:   true,
      modules: {
        where:   { isPublished: true },
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            where:   { isPublished: true },
            orderBy: { sortOrder: "asc" },
            include: { progress: { where: { studentId } } },
          },
        },
      },
    },
  });

  // Cursos individuais desbloqueados pelo aluno
  const courseAccessList = await prisma.studentCourseAccess.findMany({
    where:  { studentId, isActive: true },
    select: { courseId: true },
  });
  const unlockedCourseIds = new Set(courseAccessList.map((a) => a.courseId));

  const result: {
    id:               string;
    title:            string;
    description:      string | null;
    thumbnailUrl:     string | null;
    level:            number;
    fieldName:        string;
    fieldSlug:        string;
    checkoutUrl:      string | null;
    isUnlocked:       boolean;
    moduleCount:      number;
    totalLessons:     number;
    completedLessons: number;
  }[] = [];

  for (const c of allCourses) {
    const isUnlocked = unlockedCourseIds.has(c.id);

    result.push({
      id:               c.id,
      title:            c.title,
      description:      c.description,
      thumbnailUrl:     c.thumbnailUrl,
      level:            c.level,
      fieldName:        c.field.name,
      fieldSlug:        c.field.slug,
      checkoutUrl:      c.checkoutUrl,
      isUnlocked,
      moduleCount:      c.modules.length,
      totalLessons:     c.modules.reduce((s, m) => s + m.lessons.length, 0),
      completedLessons: c.modules.reduce(
        (s, m) => s + m.lessons.filter((l) => l.progress[0]?.completed).length,
        0
      ),
    });
  }

  // Unlocked courses first, then locked — preserve sortOrder within each group
  return result.sort((a, b) => {
    if (a.isUnlocked === b.isUnlocked) return 0;
    return a.isUnlocked ? -1 : 1;
  });
}

// ── Course detail ─────────────────────────────────────────────────────────────

export async function getCursoForStudent(cursoId: string) {
  const { id: studentId } = await requireStudent();

  const course = await prisma.course.findUnique({
    where:   { id: cursoId },
    include: {
      field: true,
      modules: {
        where:   { isPublished: true },
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: {
            where:   { isPublished: true },
            orderBy: { sortOrder: "asc" },
            include: { progress: { where: { studentId } } },
          },
        },
      },
    },
  });

  if (!course) return null;

  const courseAccess = await prisma.studentCourseAccess.findUnique({
    where: { studentId_courseId: { studentId, courseId: course.id } },
  });

  const isUnlocked      = !!(courseAccess?.isActive);
  const accessGrantedAt = courseAccess?.grantedAt ?? new Date();

  function isDripReleased(releaseAfterDays: number): boolean {
    if (releaseAfterDays === 0) return true;
    const d = new Date(accessGrantedAt);
    d.setDate(d.getDate() + releaseAfterDays);
    return new Date() >= d;
  }

  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0);
  const completedLessons = course.modules.reduce(
    (s, m) => s + m.lessons.filter((l) => l.progress[0]?.completed).length,
    0
  );

  // First incomplete lesson for "continue"
  let firstIncomplete: string | null = null;
  outer: for (const mod of course.modules) {
    for (const l of mod.lessons) {
      if (!l.progress[0]?.completed) {
        firstIncomplete = l.id;
        break outer;
      }
    }
  }

  return {
    id:              course.id,
    title:           course.title,
    description:     course.description,
    thumbnailUrl:    course.thumbnailUrl,
    imageUrl:        course.imageUrl,
    checkoutUrl:     course.checkoutUrl,
    level:           course.level,
    fieldName:       course.field.name,
    fieldSlug:       course.field.slug,
    isUnlocked,
    totalLessons,
    completedLessons,
    firstIncomplete,
    modules: course.modules.map((mod) => ({
      id:          mod.id,
      title:       mod.title,
      description: mod.description,
      sortOrder:   mod.sortOrder,
      lessons: mod.lessons.map((l) => ({
        id:           l.id,
        title:        l.title,
        duration:     l.duration,
        isFree:       l.isFree,
        completed:    l.progress[0]?.completed ?? false,
        completedAt:  l.progress[0]?.completedAt ?? null,
        isDripLocked: isUnlocked && !isDripReleased(l.releaseAfterDays),
      })),
    })),
  };
}

// ── Lesson detail ─────────────────────────────────────────────────────────────

export async function getAulaForStudent(aulaId: string) {
  const { id: studentId } = await requireStudent();

  const lesson = await prisma.lesson.findUnique({
    where:   { id: aulaId },
    include: {
      files:    { orderBy: { sortOrder: "asc" } },
      progress: { where: { studentId } },
      module: {
        include: {
          course: { include: { field: true } },
        },
      },
    },
  });

  if (!lesson) return null;

  const courseAccess = await prisma.studentCourseAccess.findUnique({
    where: { studentId_courseId: { studentId, courseId: lesson.module.course.id } },
  });

  const isUnlocked = !!(courseAccess?.isActive);

  // Only free lessons are accessible without course access
  if (!isUnlocked && !lesson.isFree) return null;

  // Verifica drip: se a aula tem releaseAfterDays > 0, verifica se já foi liberada
  const accessGrantedAt = courseAccess?.grantedAt ?? new Date();

  function getReleaseDate(releaseAfterDays: number): Date {
    const d = new Date(accessGrantedAt);
    d.setDate(d.getDate() + releaseAfterDays);
    return d;
  }

  function isDripReleased(releaseAfterDays: number): boolean {
    if (releaseAfterDays === 0) return true;
    return new Date() >= getReleaseDate(releaseAfterDays);
  }

  // Aula bloqueada pelo drip — retorna mas sem conteúdo (isLocked = true)
  const isDripLocked = isUnlocked && lesson.releaseAfterDays > 0 && !isDripReleased(lesson.releaseAfterDays);
  const dripReleaseDate = lesson.releaseAfterDays > 0 ? getReleaseDate(lesson.releaseAfterDays) : null;

  // All published lessons in this course for sidebar + navigation
  const allLessons = await prisma.lesson.findMany({
    where:   { module: { courseId: lesson.module.courseId }, isPublished: true },
    orderBy: [{ module: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: {
      module:   { select: { id: true, title: true, sortOrder: true } },
      progress: { where: { studentId } },
    },
  });

  // Para navegação prev/next, pula aulas ainda bloqueadas pelo drip
  const releasedLessons = allLessons.filter((l) => isDripReleased(l.releaseAfterDays));
  const releasedIdx     = releasedLessons.findIndex((l) => l.id === aulaId);
  const prevLesson      = releasedIdx > 0 ? releasedLessons[releasedIdx - 1] : null;
  const nextLesson      = releasedIdx < releasedLessons.length - 1 ? releasedLessons[releasedIdx + 1] : null;

  return {
    id:              lesson.id,
    title:           lesson.title,
    description:     lesson.description,
    // Se bloqueado pelo drip, esconde vídeo e arquivos
    videoUrl:        isDripLocked ? null : lesson.videoUrl,
    thumbnailUrl:    lesson.thumbnailUrl ?? null,
    duration:        lesson.duration,
    isFree:          lesson.isFree,
    isUnlocked,
    isDripLocked,
    dripReleaseDate,
    completed:       lesson.progress[0]?.completed ?? false,
    files:           isDripLocked ? [] : lesson.files.map((f) => ({
      id:       f.id,
      name:     f.name,
      fileUrl:  f.fileUrl,
      fileType: f.fileType,
    })),
    module: {
      id:    lesson.module.id,
      title: lesson.module.title,
    },
    course: {
      id:           lesson.module.course.id,
      title:        lesson.module.course.title,
      thumbnailUrl: lesson.module.course.thumbnailUrl,
      fieldName:    lesson.module.course.field.name,
      fieldSlug:    lesson.module.course.field.slug,
    },
    prevLesson: prevLesson ? { id: prevLesson.id, title: prevLesson.title } : null,
    nextLesson: nextLesson ? { id: nextLesson.id, title: nextLesson.title } : null,
    allLessons: allLessons.map((l) => {
      const released = isDripReleased(l.releaseAfterDays);
      return {
        id:              l.id,
        title:           l.title,
        duration:        l.duration,
        completed:       l.progress[0]?.completed ?? false,
        isCurrent:       l.id === aulaId,
        moduleId:        l.module.id,
        moduleTitle:     l.module.title,
        moduleSortOrder: l.module.sortOrder,
        isLocked:        isUnlocked && !released,
        releaseDate:     !released ? getReleaseDate(l.releaseAfterDays) : null,
      };
    }),
  };
}

// ── Student profile ───────────────────────────────────────────────────────────

export async function getMyPerfil() {
  const { id: studentId } = await requireStudent();

  const student = await prisma.student.findUnique({
    where:   { id: studentId },
    include: {
      profile: true,
      avatar:  true,
    },
  });

  if (!student) return null;

  return {
    id:        student.id,
    email:     student.email,
    isActive:  student.isActive,
    createdAt: student.createdAt,
    avatarUrl: student.avatar?.url ?? null,
    profile: {
      firstName: student.profile?.firstName ?? "",
      lastName:  student.profile?.lastName  ?? "",
      whatsapp:  student.profile?.whatsapp  ?? "",
      instagram: student.profile?.instagram ?? "",
      facebook:  student.profile?.facebook  ?? "",
      bio:       student.profile?.bio       ?? "",
    },
  };
}
