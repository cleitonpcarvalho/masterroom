"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "./_auth";
import { sendEmail } from "@/lib/email/send";

// Templates padrão — criados automaticamente se não existirem
const DEFAULT_TEMPLATES = [
  {
    slug:      "boas-vindas",
    name:      "Acesso Liberado",
    subject:   "Bem-vindo ao Master Room Members, {{firstName}}!",
    variables: ["firstName", "email", "linkCriarSenha", "cursoTitle", "campoName"],
    html: `<h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Bem-vindo, {{firstName}}! 🎉</h1>
<p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
  A sua conta no <strong style="color:#fff;">Master Room Members</strong> foi criada com sucesso.
  Clique no botão abaixo para criar a sua senha e aceder aos seus cursos.
</p>
<p style="color:#a0a0c0;font-size:14px;margin:0 0 8px;">O seu e-mail de acesso é:</p>
<p style="color:#fff;font-size:16px;font-weight:600;margin:0 0 24px;">{{email}}</p>
<table cellpadding="0" cellspacing="0" style="margin:24px 0;">
  <tr>
    <td style="background:linear-gradient(135deg,#7c6af7,#a78bfa);border-radius:10px;">
      <a href="{{linkCriarSenha}}" style="display:inline-block;padding:14px 32px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;border-radius:10px;">
        Criar minha senha
      </a>
    </td>
  </tr>
</table>
<p style="color:#555570;font-size:12px;margin:24px 0 0;">
  Este link expira em 48 horas. Se não reconhece esta conta, ignore este email.
</p>`,
  },
  {
    slug:      "recuperacao-senha",
    name:      "Recuperação de Senha",
    subject:   "Redefinição de senha — Master Room Members",
    variables: ["firstName", "linkRedefinirSenha"],
    html: `<h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Recuperação de senha</h1>
<p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
  Olá, <strong style="color:#fff;">{{firstName}}</strong>!<br/>
  Recebemos um pedido para redefinir a senha da sua conta.
  Clique no botão abaixo para criar uma nova senha.
</p>
<table cellpadding="0" cellspacing="0" style="margin:24px 0;">
  <tr>
    <td style="background:linear-gradient(135deg,#7c6af7,#a78bfa);border-radius:10px;">
      <a href="{{linkRedefinirSenha}}" style="display:inline-block;padding:14px 32px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;border-radius:10px;">
        Redefinir minha senha
      </a>
    </td>
  </tr>
</table>
<p style="color:#f59e0b;font-size:13px;margin:0;">
  ⚠️ Este link expira em <strong>2 horas</strong>. Se não pediu esta alteração, ignore este email.
</p>`,
  },
  {
    slug:      "novo-curso",
    name:      "Novo Curso Adquirido",
    subject:   "Novo curso disponível: {{cursoTitle}}",
    variables: ["firstName", "cursoTitle", "campoName", "linkPlataforma"],
    html: `<h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Novo curso disponível! 🎓</h1>
<p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
  Olá, <strong style="color:#fff;">{{firstName}}</strong>!<br/>
  A sua nova compra foi confirmada. O curso já está disponível na sua área de membros.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#12121c;border-radius:10px;border:1px solid #2a2a3a;padding:20px;margin-bottom:24px;">
  <tr><td style="padding:6px 0;">
    <span style="color:#666;font-size:13px;">Campo</span><br/>
    <strong style="color:#a78bfa;font-size:15px;">{{campoName}}</strong>
  </td></tr>
  <tr><td style="padding:6px 0;">
    <span style="color:#666;font-size:13px;">Curso</span><br/>
    <strong style="color:#fff;font-size:15px;">{{cursoTitle}}</strong>
  </td></tr>
</table>
<table cellpadding="0" cellspacing="0" style="margin:24px 0;">
  <tr>
    <td style="background:linear-gradient(135deg,#7c6af7,#a78bfa);border-radius:10px;">
      <a href="{{linkPlataforma}}" style="display:inline-block;padding:14px 32px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;border-radius:10px;">
        Aceder ao curso
      </a>
    </td>
  </tr>
</table>
<p style="color:#555570;font-size:12px;margin:24px 0 0;">
  Bom estudo! Estamos aqui se precisar de ajuda.
</p>`,
  },
  {
    slug:      "acesso-liberado",
    name:      "Boas Vindas",
    subject:   "Acesso liberado: {{cursoTitle}}",
    variables: ["firstName", "cursoTitle", "campoName", "linkPlataforma"],
    html: `<h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Acesso liberado! 🚀</h1>
<p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
  Olá, <strong style="color:#fff;">{{firstName}}</strong>!<br/>
  O seu acesso ao curso foi confirmado. Pode começar agora mesmo.
</p>
<table width="100%" cellpadding="0" cellspacing="0" style="background:#12121c;border-radius:10px;border:1px solid #2a2a3a;padding:20px;margin-bottom:24px;">
  <tr><td style="padding:6px 0;">
    <span style="color:#666;font-size:13px;">Campo</span><br/>
    <strong style="color:#a78bfa;font-size:15px;">{{campoName}}</strong>
  </td></tr>
  <tr><td style="padding:6px 0;">
    <span style="color:#666;font-size:13px;">Curso</span><br/>
    <strong style="color:#fff;font-size:15px;">{{cursoTitle}}</strong>
  </td></tr>
</table>
<table cellpadding="0" cellspacing="0" style="margin:24px 0;">
  <tr>
    <td style="background:linear-gradient(135deg,#7c6af7,#a78bfa);border-radius:10px;">
      <a href="{{linkPlataforma}}" style="display:inline-block;padding:14px 32px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;border-radius:10px;">
        Ir para os meus cursos
      </a>
    </td>
  </tr>
</table>`,
  },
];

// ── Queries ───────────────────────────────────────────────────────────────────

export async function getEmailTemplates() {
  await requireAdmin();

  // Garantir que os templates padrão existem
  for (const t of DEFAULT_TEMPLATES) {
    await prisma.emailTemplate.upsert({
      where:  { slug: t.slug },
      update: { name: t.name, variables: JSON.stringify(t.variables) },
      create: {
        slug:      t.slug,
        name:      t.name,
        subject:   t.subject,
        html:      t.html,
        variables: JSON.stringify(t.variables),
        isActive:  true,
      },
    });
  }

  // Ordem explícita: Acesso Liberado → Boas Vindas → Recuperação de Senha → Novo Curso
  const SLUG_ORDER = ["boas-vindas", "acesso-liberado", "recuperacao-senha", "novo-curso"];
  const all = await prisma.emailTemplate.findMany();
  return all.sort((a, b) => {
    const ia = SLUG_ORDER.indexOf(a.slug);
    const ib = SLUG_ORDER.indexOf(b.slug);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export async function getEmailTemplate(slug: string) {
  await requireAdmin();
  return prisma.emailTemplate.findUnique({ where: { slug } });
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function updateEmailTemplate(
  id: string,
  data: { subject: string; html: string; isActive: boolean }
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();

    if (!data.subject.trim()) return { success: false, error: "Assunto obrigatório." };
    if (!data.html.trim())    return { success: false, error: "Corpo do email obrigatório." };

    await prisma.emailTemplate.update({ where: { id }, data });
    revalidatePath("/admin/resend");
    revalidatePath("/admin/postmark");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Erro ao guardar." };
  }
}

// ── Envio de teste ────────────────────────────────────────────────────────────

const DUMMY_VARS: Record<string, string> = {
  firstName:          "João",
  email:              "joao@exemplo.com",
  linkCriarSenha:     "https://masterroommembers.com/redefinir-senha?token=TESTE123",
  linkRedefinirSenha: "https://masterroommembers.com/redefinir-senha?token=TESTE456",
  cursoTitle:         "Curso de Exemplo",
  campoName:          "Marketing Digital",
  linkPlataforma:     "https://masterroommembers.com/student/dashboard",
};

function interpolateDummy(str: string): string {
  return Object.entries(DUMMY_VARS).reduce(
    (s, [key, val]) => s.replaceAll(`{{${key}}}`, val),
    str
  );
}

export async function sendTestEmail(
  templateId: string,
  toEmail: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin();

    if (!toEmail || !toEmail.includes("@")) {
      return { success: false, error: "Email de destino inválido." };
    }

    const template = await prisma.emailTemplate.findUnique({ where: { id: templateId } });
    if (!template) return { success: false, error: "Template não encontrado." };

    const subject = interpolateDummy(template.subject) + " [TESTE]";
    const html    = interpolateDummy(template.html);

    return sendEmail({ to: toEmail, subject, html });
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Erro ao enviar." };
  }
}
