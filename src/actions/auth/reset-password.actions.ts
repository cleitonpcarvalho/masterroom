"use server";

import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";

const TOKEN_EXPIRY_HOURS = 2;

// ── Passo 1: solicitar reset ───────────────────────────────────────────────────

export async function requestPasswordReset(email: string): Promise<
  | { success: true;  message: string; token?: string } // token só retornado em dev
  | { success: false; error: string }
> {
  if (!email || !email.includes("@")) {
    return { success: false, error: "Email inválido." };
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Verifica em alunos e admins
  const student = await prisma.student.findUnique({ where: { email: normalizedEmail } });
  const admin   = await prisma.adminUser.findUnique({ where: { email: normalizedEmail } });

  if (!student && !admin) {
    return {
      success: false,
      error:   "Este e-mail não está cadastrado no sistema. Verifique o e-mail e tente novamente.",
    };
  }

  const token  = crypto.randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  if (student) {
    await prisma.student.update({
      where: { email: normalizedEmail },
      data:  { resetToken: token, resetTokenExpiry: expiry },
    });
  } else if (admin) {
    await prisma.adminUser.update({
      where: { email: normalizedEmail },
      data:  { resetToken: token, resetTokenExpiry: expiry },
    });
  }

  // Enviar email via Resend
  try {
    const { sendRecuperacaoSenha } = await import("@/lib/email/send");

    const profile = student
      ? await (await import("@/lib/db/prisma")).prisma.studentProfile.findUnique({ where: { studentId: student.id } })
      : null;

    const firstName = profile?.firstName ?? admin?.name?.split(" ")[0] ?? "Utilizador";
    await sendRecuperacaoSenha({ to: normalizedEmail, firstName, resetToken: token });
  } catch (err) {
    console.error("[reset-password] Erro ao enviar email:", err);
  }

  // Em desenvolvimento, retornamos o token para facilitar os testes
  const isDev = process.env.NODE_ENV !== "production";

  return {
    success: true,
    message: "Se este e-mail estiver cadastrado, receberá um link em breve.",
    ...(isDev ? { token } : {}),
  };
}

// ── Passo 2: validar token ─────────────────────────────────────────────────────

export async function validateResetToken(token: string): Promise<
  | { valid: true;  email: string; type: "student" | "admin" }
  | { valid: false; error: string }
> {
  if (!token) return { valid: false, error: "Token inválido." };

  const now = new Date();

  const student = await prisma.student.findUnique({ where: { resetToken: token } });
  if (student) {
    if (!student.resetTokenExpiry || student.resetTokenExpiry < now) {
      return { valid: false, error: "Este link expirou. Solicite um novo." };
    }
    return { valid: true, email: student.email, type: "student" };
  }

  const admin = await prisma.adminUser.findUnique({ where: { resetToken: token } });
  if (admin) {
    if (!admin.resetTokenExpiry || admin.resetTokenExpiry < now) {
      return { valid: false, error: "Este link expirou. Solicite um novo." };
    }
    return { valid: true, email: admin.email, type: "admin" };
  }

  return { valid: false, error: "Link inválido ou já utilizado." };
}

// ── Passo 3: definir nova senha ────────────────────────────────────────────────

export async function resetPassword(token: string, newPassword: string): Promise<
  | { success: true;  message: string }
  | { success: false; error: string }
> {
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: "A senha deve ter pelo menos 6 caracteres." };
  }

  const validation = await validateResetToken(token);
  if (!validation.valid) return { success: false, error: validation.error };

  const hashed = await bcrypt.hash(newPassword, 12);

  if (validation.type === "student") {
    await prisma.student.update({
      where: { email: validation.email },
      data:  { password: hashed, resetToken: null, resetTokenExpiry: null },
    });
  } else {
    await prisma.adminUser.update({
      where: { email: validation.email },
      data:  { password: hashed, resetToken: null, resetTokenExpiry: null },
    });
  }

  return { success: true, message: "Senha redefinida com sucesso! Pode fazer login agora." };
}
