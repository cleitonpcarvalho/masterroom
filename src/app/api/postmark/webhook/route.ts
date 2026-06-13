import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

async function getWebhookToken(): Promise<string | null> {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "postmark" },
    include: { credentials: true },
  });
  return integration?.credentials.find((c) => c.key === "webhookToken")?.value ?? null;
}

export async function POST(req: NextRequest) {
  const webhookToken = await getWebhookToken();

  // Verificar token de autenticação se configurado
  if (webhookToken) {
    const authHeader = req.headers.get("x-postmark-token") ??
                       req.headers.get("authorization")?.replace("Bearer ", "");
    if (authHeader !== webhookToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const event = await req.json() as { RecordType: string; MessageID?: string };

  console.log(`[postmark-webhook] Evento: ${event.RecordType}`);

  // Processar eventos
  switch (event.RecordType) {
    case "Delivery":
      console.log(`[postmark-webhook] Email entregue: ${event.MessageID}`);
      break;
    case "Bounce":
      console.warn(`[postmark-webhook] Bounce: ${event.MessageID}`);
      break;
    case "SpamComplaint":
      console.warn(`[postmark-webhook] Spam complaint: ${event.MessageID}`);
      break;
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
