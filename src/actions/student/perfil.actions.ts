"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { hashPassword, verifyPassword } from "@/lib/auth/hash";
import { requireStudent, type StudentActionResult } from "./_auth";

const PerfilSchema = z.object({
  firstName: z.string().min(1, "Nome obrigatório"),
  lastName:  z.string().min(1, "Sobrenome obrigatório"),
  whatsapp:  z.string().optional().nullable(),
  instagram: z.string().optional().nullable(),
  facebook:  z.string().optional().nullable(),
  bio:       z.string().max(300, "Bio muito longa (máx. 300 caracteres)").optional().nullable(),
  avatarUrl: z
    .string()
    .optional()
    .nullable()
    .refine(
      (v) =>
        !v ||
        v === "" ||
        v.startsWith("data:image/") ||
        /^https?:\/\/.+/.test(v),
      { message: "Imagem inválida" }
    ),
});

const SenhaSchema = z.object({
  currentPassword: z.string().min(1, "Senha atual obrigatória"),
  newPassword:     z.string().min(6, "Nova senha deve ter pelo menos 6 caracteres"),
});

export type PerfilInput = z.infer<typeof PerfilSchema>;

export async function updatePerfil(input: PerfilInput): Promise<StudentActionResult> {
  try {
    const { id: studentId } = await requireStudent();
    const data = PerfilSchema.parse(input);

    await prisma.studentProfile.upsert({
      where:  { studentId },
      create: {
        studentId,
        firstName: data.firstName,
        lastName:  data.lastName,
        whatsapp:  data.whatsapp  ?? null,
        instagram: data.instagram ?? null,
        facebook:  data.facebook  ?? null,
        bio:       data.bio       ?? null,
      },
      update: {
        firstName: data.firstName,
        lastName:  data.lastName,
        whatsapp:  data.whatsapp  ?? null,
        instagram: data.instagram ?? null,
        facebook:  data.facebook  ?? null,
        bio:       data.bio       ?? null,
      },
    });

    // Update avatar if provided
    if (data.avatarUrl) {
      await prisma.studentAvatar.upsert({
        where:  { studentId },
        create: { studentId, url: data.avatarUrl },
        update: { url: data.avatarUrl },
      });
    }

    revalidatePath("/student/perfil");
    revalidatePath("/student/dashboard");
    return { success: true, data: undefined, message: "Perfil atualizado com sucesso!" };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao atualizar perfil." };
  }
}

export async function updateSenha(
  input: z.infer<typeof SenhaSchema>
): Promise<StudentActionResult> {
  try {
    const { id: studentId } = await requireStudent();
    const data = SenhaSchema.parse(input);

    const student = await prisma.student.findUniqueOrThrow({ where: { id: studentId } });
    const valid   = await verifyPassword(data.currentPassword, student.password);
    if (!valid) return { success: false, error: "Senha atual incorreta." };

    const hashed = await hashPassword(data.newPassword);
    await prisma.student.update({ where: { id: studentId }, data: { password: hashed } });

    return { success: true, data: undefined, message: "Senha alterada com sucesso!" };
  } catch (e: unknown) {
    if (e instanceof z.ZodError) return { success: false, error: e.errors[0].message };
    if (e instanceof Error)      return { success: false, error: e.message };
    return { success: false, error: "Erro ao alterar senha." };
  }
}
