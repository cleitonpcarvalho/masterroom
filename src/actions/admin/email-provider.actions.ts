"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "./_auth";

type Provider = "resend" | "postmark" | "none";

export async function setActiveEmailProvider(provider: Provider): Promise<
  { success: true } | { success: false; error: string }
> {
  try {
    await requireAdmin();

    // Desactivar todos os provedores de email transacional
    await prisma.integration.updateMany({
      where: { slug: { in: ["resend", "postmark"] } },
      data:  { isActive: false },
    });

    // Activar o escolhido
    if (provider !== "none") {
      await prisma.integration.updateMany({
        where: { slug: provider },
        data:  { isActive: true },
      });
    }

    revalidatePath("/admin/configuracoes/email-provider");
    revalidatePath("/admin/resend");
    revalidatePath("/admin/postmark");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Erro ao guardar." };
  }
}

export async function getActiveEmailProvider(): Promise<"resend" | "postmark" | null> {
  const integrations = await prisma.integration.findMany({
    where: { slug: { in: ["resend", "postmark"] }, isActive: true },
    include: { credentials: true },
  });

  // Postmark tem prioridade se estiver activo e configurado
  const postmark = integrations.find((i) => i.slug === "postmark");
  if (postmark) {
    const hasToken = postmark.credentials.some((c) => c.key === "serverToken" && c.value);
    if (hasToken) return "postmark";
  }

  const resend = integrations.find((i) => i.slug === "resend");
  if (resend) {
    const hasKey = resend.credentials.some((c) => c.key === "apiKey" && c.value);
    if (hasKey) return "resend";
  }

  return null;
}
