import { prisma } from "@/lib/db/prisma";

// Agenda um email para ser enviado no futuro
export async function queueEmail({
  to,
  templateSlug,
  variables,
  delayMinutes = 0,
}: {
  to:            string;
  templateSlug:  string;
  variables:     Record<string, string>;
  delayMinutes?: number;
}) {
  const sendAt = new Date(Date.now() + delayMinutes * 60 * 1000);

  await prisma.emailQueue.create({
    data: { to, templateSlug, variables, sendAt, sent: false },
  });
}

// Processa emails pendentes (chamado pelo cron)
export async function processPendingEmails() {
  const pending = await prisma.emailQueue.findMany({
    where:   { sent: false, sendAt: { lte: new Date() } },
    take:    20,
    orderBy: { sendAt: "asc" },
  });

  if (pending.length === 0) return { processed: 0 };

  // Usa o sendEmail genérico — respeita o provedor activo (Postmark ou Resend)
  const { sendEmail } = await import("./send");

  let processed = 0;

  for (const item of pending) {
    try {
      const template = await prisma.emailTemplate.findUnique({
        where: { slug: item.templateSlug },
      });

      if (!template || !template.isActive) {
        await prisma.emailQueue.update({
          where: { id: item.id },
          data:  { sent: true, sentAt: new Date(), error: "Template inactivo ou não encontrado." },
        });
        continue;
      }

      const vars = item.variables as Record<string, string>;

      const subject = Object.entries(vars).reduce(
        (s, [k, v]) => s.replaceAll(`{{${k}}}`, v), template.subject
      );
      const html = Object.entries(vars).reduce(
        (s, [k, v]) => s.replaceAll(`{{${k}}}`, v), template.html
      );

      const result = await sendEmail({ to: item.to, subject, html });

      await prisma.emailQueue.update({
        where: { id: item.id },
        data:  {
          sent:   result.success,
          sentAt: result.success ? new Date() : null,
          error:  result.success ? null : (result.error ?? null),
        },
      });

      if (result.success) processed++;
    } catch (err) {
      await prisma.emailQueue.update({
        where: { id: item.id },
        data:  { error: err instanceof Error ? err.message : String(err) },
      });
    }
  }

  return { processed };
}
