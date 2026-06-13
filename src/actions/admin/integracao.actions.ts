"use server";

import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "./_auth";
import { IntegrationType } from "@prisma/client";
import { revalidatePath } from "next/cache";

export type CredentialMap = Record<string, string>;

export type IntegrationConfig = {
  id:          string;
  slug:        string;
  name:        string;
  type:        IntegrationType;
  isActive:    boolean;
  credentials: CredentialMap;
};

/** Fetch (or create) an integration record + its credentials by slug. */
export async function getIntegrationConfig(
  slug: string,
  defaults: { name: string; type: IntegrationType; description?: string },
): Promise<IntegrationConfig> {
  await requireAdmin();

  // Upsert so the row is guaranteed to exist
  const integration = await prisma.integration.upsert({
    where:  { slug },
    update: {},
    create: {
      slug,
      name:        defaults.name,
      type:        defaults.type,
      description: defaults.description ?? null,
      isActive:    false,
    },
    include: { credentials: true },
  });

  const credentials: CredentialMap = {};
  for (const c of integration.credentials) {
    credentials[c.key] = c.value;
  }

  return {
    id:          integration.id,
    slug:        integration.slug,
    name:        integration.name,
    type:        integration.type,
    isActive:    integration.isActive,
    credentials,
  };
}

export type SaveIntegrationResult =
  | { success: true;  message: string }
  | { success: false; error: string };

/**
 * Upsert credential key-value pairs for an integration.
 * Empty values are deleted; non-empty values are upserted.
 */
export async function saveIntegrationConfig(
  slug:        string,
  credentials: CredentialMap,
  isActive:    boolean,
): Promise<SaveIntegrationResult> {
  try {
    await requireAdmin();

    const integration = await prisma.integration.findUnique({ where: { slug } });
    if (!integration) return { success: false, error: "Integração não encontrada." };

    // Update isActive flag
    await prisma.integration.update({
      where: { id: integration.id },
      data:  { isActive },
    });

    // Upsert / delete each credential
    await Promise.all(
      Object.entries(credentials).map(([key, value]) => {
        if (value.trim() === "") {
          // Delete blank entries so they don't count as "configured"
          return prisma.integrationCredential.deleteMany({
            where: { integrationId: integration.id, key },
          });
        }
        return prisma.integrationCredential.upsert({
          where:  { integrationId_key: { integrationId: integration.id, key } },
          update: { value: value.trim() },
          create: { integrationId: integration.id, key, value: value.trim() },
        });
      }),
    );

    revalidatePath("/admin/integracoes");
    revalidatePath("/admin/email-marketing");
    revalidatePath("/admin/stripe");

    return { success: true, message: "Configuração salva com sucesso!" };
  } catch (err) {
    console.error("[saveIntegrationConfig]", err);
    return { success: false, error: "Erro ao salvar. Tente novamente." };
  }
}
