import { sendEmailPostmark } from "./postmark";
import { sendEmailResend } from "./resend";
import { queueEmail } from "./queue";
import { prisma } from "@/lib/db/prisma";
import { getActiveEmailProvider } from "@/actions/admin/email-provider.actions";

const BASE_URL = process.env.NEXTAUTH_URL || "https://masterroommembers.com";

// ── Provedor activo ───────────────────────────────────────────────────────────

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to:      string;
  subject: string;
  html:    string;
}): Promise<{ success: boolean; error?: string }> {
  const provider = await getActiveEmailProvider();

  if (provider === "postmark") {
    return sendEmailPostmark({ to, subject, html });
  }

  if (provider === "resend") {
    return sendEmailResend({ to, subject, html });
  }

  console.warn("[email] Nenhum provedor de email activo configurado.");
  return { success: false, error: "Nenhum provedor de email configurado." };
}

// ── Delay do email de acesso liberado ─────────────────────────────────────────
// Lê do provedor activo (postmark ou resend)

async function getAcessoLiberadoDelay(): Promise<number> {
  const provider = await getActiveEmailProvider();
  const slug     = provider ?? "postmark";

  const integration = await prisma.integration.findUnique({
    where:   { slug },
    include: { credentials: true },
  });

  const raw     = integration?.credentials.find((c) => c.key === "acessoLiberadoDelay")?.value;
  const minutes = parseInt(raw ?? "5", 10);
  return isNaN(minutes) ? 5 : minutes;
}

// ── Interpolação de variáveis ─────────────────────────────────────────────────

function interpolate(str: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (s, [key, val]) => s.replaceAll(`{{${key}}}`, val),
    str
  );
}

async function getTemplate(slug: string) {
  return prisma.emailTemplate.findUnique({ where: { slug } });
}

// ── Boas-vindas ───────────────────────────────────────────────────────────────

export async function sendBoasVindas({
  to,
  firstName,
  resetToken,
  cursoTitle,
  campoName,
}: {
  to:          string;
  firstName:   string;
  resetToken:  string;
  cursoTitle?: string;
  campoName?:  string;
}) {
  const template = await getTemplate("boas-vindas");
  if (!template?.isActive) {
    console.warn("[email] Template 'boas-vindas' não encontrado ou inactivo.");
    return;
  }

  const vars = {
    firstName,
    email:          to,
    linkCriarSenha: `${BASE_URL}/redefinir-senha?token=${resetToken}`,
    cursoTitle:     cursoTitle ?? "",
    campoName:      campoName  ?? "",
  };

  return sendEmail({
    to,
    subject: interpolate(template.subject, vars),
    html:    interpolate(template.html, vars),
  });
}

// ── Recuperação de senha ──────────────────────────────────────────────────────

export async function sendRecuperacaoSenha({
  to,
  firstName,
  resetToken,
}: {
  to:         string;
  firstName:  string;
  resetToken: string;
}) {
  const template = await getTemplate("recuperacao-senha");
  if (!template?.isActive) {
    console.warn("[email] Template 'recuperacao-senha' não encontrado ou inactivo.");
    return;
  }

  const vars = {
    firstName,
    linkRedefinirSenha: `${BASE_URL}/redefinir-senha?token=${resetToken}`,
  };

  return sendEmail({
    to,
    subject: interpolate(template.subject, vars),
    html:    interpolate(template.html, vars),
  });
}

// ── Acesso liberado (com delay) ───────────────────────────────────────────────

export async function sendAcessoLiberado({
  to,
  firstName,
  cursoTitle,
  campoName,
}: {
  to:         string;
  firstName:  string;
  cursoTitle: string;
  campoName:  string;
}) {
  const delayMinutes = await getAcessoLiberadoDelay();

  await queueEmail({
    to,
    templateSlug: "acesso-liberado",
    variables: {
      firstName,
      cursoTitle,
      campoName,
      linkPlataforma: `${BASE_URL}/student/dashboard`,
    },
    delayMinutes,
  });

  console.log(`[email] Acesso liberado agendado para ${to} em ${delayMinutes} minutos.`);
}

// ── Novo curso (aluno existente) ──────────────────────────────────────────────

export async function sendNovoCurso({
  to,
  firstName,
  cursoTitle,
  campoName,
}: {
  to:         string;
  firstName:  string;
  cursoTitle: string;
  campoName:  string;
}) {
  const template = await getTemplate("novo-curso");
  if (!template?.isActive) {
    console.warn("[email] Template 'novo-curso' não encontrado ou inactivo.");
    return;
  }

  const vars = {
    firstName,
    cursoTitle,
    campoName,
    linkPlataforma: `${BASE_URL}/student/dashboard`,
  };

  return sendEmail({
    to,
    subject: interpolate(template.subject, vars),
    html:    interpolate(template.html, vars),
  });
}
