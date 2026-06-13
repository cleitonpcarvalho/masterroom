import { Resend } from "resend";
import { prisma } from "@/lib/db/prisma";

// Carrega as credenciais do Resend da base de dados
async function getResendCredentials() {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "resend" },
    include: { credentials: true },
  });

  if (!integration?.isActive) return null;

  const get = (key: string) =>
    integration.credentials.find((c) => c.key === key)?.value ?? "";

  const apiKey = get("apiKey");
  if (!apiKey) return null;

  return {
    apiKey,
    fromEmail: get("fromEmail") || "no-reply@masterroommembers.com",
    fromName:  get("fromName")  || "Master Room Members",
    replyTo:   get("replyTo")   || undefined,
    webhookSecret: get("webhookSecret") || "",
  };
}

export async function getResendClient() {
  const creds = await getResendCredentials();
  if (!creds) return null;
  return { client: new Resend(creds.apiKey), creds };
}

// ── Enviar email genérico ─────────────────────────────────────────────────────

export async function sendEmailResend({
  to,
  subject,
  html,
}: {
  to:      string;
  subject: string;
  html:    string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const resend = await getResendClient();
    if (!resend) {
      console.warn("[resend] Integração não configurada ou inactiva.");
      return { success: false, error: "Resend não configurado." };
    }

    const { client, creds } = resend;
    const from = `${creds.fromName} <${creds.fromEmail}>`;

    const { error } = await client.emails.send({
      from, to, subject, html,
      ...(creds.replyTo ? { replyTo: creds.replyTo } : {}),
    });

    if (error) {
      console.error("[resend] Erro ao enviar email:", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[resend] Erro inesperado:", message);
    return { success: false, error: message };
  }
}

// ── Função principal — usa o provedor activo automaticamente ──────────────────

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to:      string;
  subject: string;
  html:    string;
}): Promise<{ success: boolean; error?: string }> {
  const { getActiveEmailProvider } = await import("@/actions/admin/email-provider.actions");
  const provider = await getActiveEmailProvider();

  if (provider === "postmark") {
    const { sendEmailPostmark } = await import("./postmark");
    return sendEmailPostmark({ to, subject, html });
  }

  // Default: Resend
  return sendEmailResend({ to, subject, html });
}
