import * as postmark from "postmark";
import { prisma } from "@/lib/db/prisma";

async function getPostmarkCredentials() {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "postmark" },
    include: { credentials: true },
  });

  if (!integration?.isActive) return null;

  const get = (key: string) =>
    integration.credentials.find((c) => c.key === key)?.value ?? "";

  const serverToken = get("serverToken");
  if (!serverToken) return null;

  return {
    serverToken,
    fromEmail:     get("fromEmail") || "no-reply@masterroommembers.com",
    fromName:      get("fromName")  || "Master Room Members",
    replyTo:       get("replyTo")   || undefined,
    messageStream: get("messageStream") || "outbound",
  };
}

export async function sendEmailPostmark({
  to,
  subject,
  html,
}: {
  to:      string;
  subject: string;
  html:    string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const creds = await getPostmarkCredentials();
    if (!creds) return { success: false, error: "Postmark não configurado." };

    const client = new postmark.ServerClient(creds.serverToken);

    await client.sendEmail({
      From:          `${creds.fromName} <${creds.fromEmail}>`,
      To:            to,
      Subject:       subject,
      HtmlBody:      html,
      MessageStream: creds.messageStream,
      ...(creds.replyTo ? { ReplyTo: creds.replyTo } : {}),
    });

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[postmark] Erro ao enviar email:", message);
    return { success: false, error: message };
  }
}
