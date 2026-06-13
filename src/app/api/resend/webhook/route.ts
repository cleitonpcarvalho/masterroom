import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

async function getWebhookSecret(): Promise<string | null> {
  const integration = await prisma.integration.findUnique({
    where:   { slug: "resend" },
    include: { credentials: true },
  });
  return integration?.credentials.find((c) => c.key === "webhookSecret")?.value ?? null;
}

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get("svix-signature");
  const svixId    = req.headers.get("svix-id");
  const svixTs    = req.headers.get("svix-timestamp");

  if (!signature || !svixId || !svixTs) {
    return NextResponse.json({ error: "Missing headers" }, { status: 400 });
  }

  const webhookSecret = await getWebhookSecret();
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  }

  // Verificar assinatura usando HMAC
  const crypto = await import("crypto");
  const signedContent = `${svixId}.${svixTs}.${body}`;
  const secretBytes   = Buffer.from(webhookSecret.replace("whsec_", ""), "base64");
  const hmac          = crypto.createHmac("sha256", secretBytes);
  hmac.update(signedContent);
  const computedSig = hmac.digest("base64");

  const signatures = signature.split(" ").map((s) => s.split(",")[1]);
  const valid = signatures.some((s) => s === computedSig);

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body) as { type: string; data: Record<string, unknown> };

  console.log(`[resend-webhook] Evento recebido: ${event.type}`);

  // Guardar log do evento (futuro)
  // await prisma.emailLog.create({ ... });

  return NextResponse.json({ received: true });
}
