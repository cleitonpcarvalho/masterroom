"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "./_auth";
import { hashPassword, verifyPassword } from "@/lib/auth/hash";
import { revalidatePath } from "next/cache";
import { getIntegrationConfig, saveIntegrationConfig, type IntegrationConfig } from "./integracao.actions";

/* ── Platform settings stored as IntegrationCredentials ─────────────────── */

/** Admin-only: upserts the record and requires ADMIN session. */
export async function getPlatformConfig(): Promise<IntegrationConfig> {
  return getIntegrationConfig("platform-config", {
    name:        "Plataforma",
    type:        "OTHER",
    description: "Configurações gerais da plataforma.",
  });
}

/**
 * Public read: returns platform credentials without requiring admin session.
 * Safe to call from student pages.
 */
export async function getPublicPlatformConfig(): Promise<Record<string, string>> {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "platform-config" },
    include: { credentials: true },
  });
  if (!integration) return {};
  return Object.fromEntries(integration.credentials.map((c) => [c.key, c.value]));
}

export async function savePlatformConfig(
  values: Record<string, string>,
): Promise<{ success: boolean; message?: string; error?: string }> {
  const result = await saveIntegrationConfig("platform-config", values, true);
  if (result.success) revalidatePath("/admin/configuracoes");
  return result.success
    ? { success: true, message: result.message }
    : { success: false, error: result.error };
}

/* ── Admin password change ───────────────────────────────────────────────── */

export type ChangePasswordResult =
  | { success: true;  message: string }
  | { success: false; error: string };

export async function changeAdminPassword(
  currentPassword: string,
  newPassword:     string,
): Promise<ChangePasswordResult> {
  try {
    const session = await requireAdmin();
    const email   = session.user.email!;

    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "A nova senha deve ter pelo menos 6 caracteres." };
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) return { success: false, error: "Usuário não encontrado." };

    const valid = await verifyPassword(currentPassword, admin.password);
    if (!valid) return { success: false, error: "Senha atual incorreta." };

    const hashed = await hashPassword(newPassword);
    await prisma.adminUser.update({
      where: { id: admin.id },
      data:  { password: hashed },
    });

    return { success: true, message: "Senha alterada com sucesso!" };
  } catch (err) {
    console.error("[changeAdminPassword]", err);
    return { success: false, error: "Erro ao alterar a senha. Tente novamente." };
  }
}
