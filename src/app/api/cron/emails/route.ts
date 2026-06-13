import { NextRequest, NextResponse } from "next/server";
import { processPendingEmails } from "@/lib/email/queue";

// Protecção simples por token — definir CRON_SECRET no .env
const CRON_SECRET = process.env.CRON_SECRET;

export async function GET(req: NextRequest) {
  // CRON_SECRET é obrigatório — sem ele a rota fica desactivada
  if (!CRON_SECRET) {
    return NextResponse.json({ error: "Cron not configured" }, { status: 503 });
  }

  const token = req.headers.get("x-cron-secret") ?? req.nextUrl.searchParams.get("secret");
  if (token !== CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await processPendingEmails();
  console.log(`[cron/emails] Processados: ${result.processed} emails`);

  return NextResponse.json({ ok: true, ...result });
}
