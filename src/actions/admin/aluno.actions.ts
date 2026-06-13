"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/hash";
import { requireAdmin, type ActionResult } from "./_auth";

// ── Schemas ───────────────────────────────────────────────────────────────────

const AlunoCreateSchema = z.object({
  email:     z.string().email("Email inválido"),
  password:  z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  firstName: z.string().min(1, "Nome obrigatório"),
  lastName:  z.string().min(1, "Sobrenome obrigatório"),
  whatsapp:  z.string().optional().nullable(),
  instagram: z.string().optional().nullable(),
  facebook:  z.string().optional().nullable(),
  isActive:  z.boolean().default(true),
});

const AlunoUpdateSchema = z.object({
  email:     z.string().email("Email inválido").optional(),
  password:  z.string().min(6).optional().nullable().or(z.literal("")),
  firstName: z.string().min(1).optional(),
  lastName:  z.string().min(1).optional(),
  whatsapp:  z.string().optional().nullable(),
  instagram: z.string().optional().nullable(),
  facebook:  z.string().optional().nullable(),
  isActive:  z.boolean().optional(),
});

const AcessoSchema = z.object({
  studentId:    z.string(),
  fieldId:      z.string(),
  currentLevel: z.coerce.number().min(1).max(20).default(1),
  isActive:     z.boolean().default(true),
  expiresAt:    z.string().datetime().optional().nullable().or(z.literal("")),
});

export type AlunoCreateInput = z.infer<typeof AlunoCreateSchema>;
export type AlunoUpdateInput = z.infer<typeof AlunoUpdateSchema>;
export type AcessoInput      = z.infer<typeof AcessoSchema>;

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getAlunos() {
  await requireAdmin();
  return prisma.student.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      profile:     true,
      avatar:      true,
      fieldAccess: { include: { field: true } },
      _count:      { select: { fieldAccess: true } },
    },
  });
}

export async function getAlunoById(id: string) {
  await requireAdmin();
  return prisma.student.findUnique({
    where: { id },
    include: {
      profile:    true,
      avatar:     true,
      fieldAccess: {
        include: { field: true },
        orderBy: { createdAt: "desc" },
      },
      courseAccess: {
        include: { course: { include: { field: true } } },
        orderBy: { grantedAt: "desc" },
      },
      stripeData: true,
    },
  });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function createAluno(input: AlunoCreateInput): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAdmin();
    const data = AlunoCreateSchema.parse(input);

    const exists = await prisma.student.findUnique({ where: { email: data.email } });
    if (exists) return { success: false, error: "Já existe um aluno com este email." };

    const hashed = await hashPassword(data.password);

    const aluno = await prisma.student.create({
      data: {
        email:    data.email,
        password: hashed,
        isActive: data.isActive,
        profile: {
          create: {
            firstName: data.firstName,
            lastName:  data.lastName,
            whatsapp:  data.whatsapp ?? null,
            instagram: data.instagram ?? null,
            facebook:  data.facebook ?? null,
          },
        },
      },
    });

    revalidatePath("/admin/alunos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: { id: aluno.id }, message: "Aluno criado com sucesso." };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao criar aluno." };
  }
}

export async function updateAluno(id: string, rawInput: AlunoUpdateInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const input = AlunoUpdateSchema.parse(rawInput) as AlunoUpdateInput;

    if (input.email) {
      const exists = await prisma.student.findFirst({
        where: { email: input.email, NOT: { id } },
      });
      if (exists) return { success: false, error: "Email já em uso por outro aluno." };
    }

    const { password, firstName, lastName, whatsapp, instagram, facebook, ...studentData } = input;

    const updates: Record<string, unknown>[] = [];

    if (Object.keys(studentData).length > 0) {
      const studentUpdate: Record<string, unknown> = { ...studentData };
      if (password) studentUpdate.password = await hashPassword(password);
      updates.push(prisma.student.update({ where: { id }, data: studentUpdate }) as unknown as Record<string, unknown>);
    }

    if (firstName || lastName || whatsapp !== undefined || instagram !== undefined || facebook !== undefined) {
      updates.push(
        prisma.studentProfile.upsert({
          where:  { studentId: id },
          create: { studentId: id, firstName: firstName ?? "", lastName: lastName ?? "", whatsapp, instagram, facebook },
          update: { firstName, lastName, whatsapp, instagram, facebook },
        }) as unknown as Record<string, unknown>
      );
    }

    if (password && !studentData.email) {
      const hashed = await hashPassword(password);
      await prisma.student.update({ where: { id }, data: { password: hashed } });
    }

    await prisma.$transaction([
      prisma.student.update({
        where: { id },
        data: {
          ...(studentData.email ? { email: studentData.email } : {}),
          ...(studentData.isActive !== undefined ? { isActive: studentData.isActive } : {}),
          ...(password ? { password: await hashPassword(password) } : {}),
        },
      }),
      ...(firstName || lastName || whatsapp !== undefined || instagram !== undefined || facebook !== undefined
        ? [prisma.studentProfile.upsert({
            where:  { studentId: id },
            create: { studentId: id, firstName: firstName ?? "", lastName: lastName ?? "", whatsapp: whatsapp ?? null, instagram: instagram ?? null, facebook: facebook ?? null },
            update: { ...(firstName !== undefined && { firstName }), ...(lastName !== undefined && { lastName }), whatsapp: whatsapp ?? null, instagram: instagram ?? null, facebook: facebook ?? null },
          })]
        : []),
    ]);

    revalidatePath("/admin/alunos");
    revalidatePath(`/admin/alunos/${id}`);
    return { success: true, data: undefined, message: "Aluno atualizado." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar aluno." };
  }
}

export async function deleteAluno(id: string, confirmText: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (confirmText !== "DELETAR ALUNO") {
      return { success: false, error: 'Digite exatamente "DELETAR ALUNO" para confirmar.' };
    }

    await prisma.student.delete({ where: { id } });
    revalidatePath("/admin/alunos");
    revalidatePath("/admin/dashboard");
    return { success: true, data: undefined, message: "Aluno deletado permanentemente." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao deletar aluno." };
  }
}

// ── Acesso por Campo ──────────────────────────────────────────────────────────

export async function addAcesso(input: AcessoInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    const data = AcessoSchema.parse(input);

    await prisma.studentFieldAccess.upsert({
      where:  { studentId_fieldId: { studentId: data.studentId, fieldId: data.fieldId } },
      create: {
        studentId:    data.studentId,
        fieldId:      data.fieldId,
        currentLevel: data.currentLevel,
        isActive:     data.isActive,
        expiresAt:    data.expiresAt ? new Date(data.expiresAt) : null,
      },
      update: {
        currentLevel: data.currentLevel,
        isActive:     data.isActive,
        expiresAt:    data.expiresAt ? new Date(data.expiresAt) : null,
      },
    });

    revalidatePath(`/admin/alunos/${data.studentId}`);
    return { success: true, data: undefined, message: "Acesso atualizado." };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao gerenciar acesso." };
  }
}

export async function removeAcesso(studentId: string, fieldId: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    await prisma.studentFieldAccess.delete({
      where: { studentId_fieldId: { studentId, fieldId } },
    });

    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: "Acesso removido." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao remover acesso." };
  }
}

// ── Acesso por Curso ──────────────────────────────────────────────────────────

export async function getCourseAccessForStudent(studentId: string) {
  await requireAdmin();
  return prisma.studentCourseAccess.findMany({
    where:   { studentId, isActive: true },
    include: { course: { include: { field: { select: { name: true } } } } },
    orderBy: { grantedAt: "desc" },
  });
}

export async function getAllCursosForAccess() {
  await requireAdmin();
  return prisma.course.findMany({
    where:   { isActive: true },
    orderBy: [{ field: { name: "asc" } }, { level: "asc" }],
    select:  { id: true, title: true, level: true, field: { select: { name: true } } },
  });
}

export async function grantCourseAccess(studentId: string, courseId: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    // Garantir acesso ao campo também
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return { success: false, error: "Curso não encontrado." };

    await prisma.studentCourseAccess.upsert({
      where:  { studentId_courseId: { studentId, courseId } },
      update: { isActive: true },
      create: { studentId, courseId, isActive: true },
    });

    await prisma.studentFieldAccess.upsert({
      where:  { studentId_fieldId: { studentId, fieldId: course.fieldId } },
      update: { isActive: true },
      create: { studentId, fieldId: course.fieldId, currentLevel: 0, isActive: true },
    });

    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: "Acesso ao curso concedido." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao conceder acesso." };
  }
}

export async function revokeCourseAccess(studentId: string, courseId: string): Promise<ActionResult> {
  try {
    await requireAdmin();

    await prisma.studentCourseAccess.updateMany({
      where: { studentId, courseId },
      data:  { isActive: false },
    });

    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: "Acesso removido." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao remover acesso." };
  }
}

export async function updateNivel(
  studentId: string,
  fieldId: string,
  level: number
): Promise<ActionResult> {
  try {
    await requireAdmin();

    await prisma.studentFieldAccess.update({
      where: { studentId_fieldId: { studentId, fieldId } },
      data:  { currentLevel: level },
    });

    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: `Nível atualizado para ${level}.` };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar nível." };
  }
}

// ── Acesso por App ────────────────────────────────────────────────────────────

export async function getAppAccessForStudent(studentId: string) {
  await requireAdmin();
  return prisma.studentAppAccess.findMany({
    where:   { studentId, isActive: true },
    include: { app: { select: { id: true, name: true, imageUrl: true } } },
    orderBy: { grantedAt: "desc" },
  });
}

export async function getAllAppsForAccess() {
  await requireAdmin();
  return prisma.app.findMany({
    where:   { isActive: true },
    orderBy: { name: "asc" },
    select:  { id: true, name: true },
  });
}

export async function grantAppAccess(studentId: string, appId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.studentAppAccess.upsert({
      where:  { studentId_appId: { studentId, appId } },
      update: { isActive: true },
      create: { studentId, appId, isActive: true },
    });
    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: "Acesso ao app concedido." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao conceder acesso." };
  }
}

export async function revokeAppAccess(studentId: string, appId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.studentAppAccess.updateMany({
      where: { studentId, appId },
      data:  { isActive: false },
    });
    revalidatePath(`/admin/alunos/${studentId}`);
    return { success: true, data: undefined, message: "Acesso ao app removido." };
  } catch (e: unknown) {
    if (e instanceof Error) return { success: false, error: e.message };
    return { success: false, error: "Erro ao remover acesso." };
  }
}
