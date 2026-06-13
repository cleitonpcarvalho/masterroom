const BASE_URL = process.env.NEXTAUTH_URL || "https://masterroommembers.com";

const wrapper = (content: string) => `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Master Room Members</title>
</head>
<body style="margin:0;padding:0;background:#0f0f14;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f0f14;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <img
                src="https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png"
                alt="Master Room Members"
                width="200"
                style="display:block;"
              />
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#1a1a24;border-radius:16px;border:1px solid #2a2a3a;padding:40px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding-top:24px;">
              <p style="color:#555570;font-size:12px;margin:0;">
                © ${new Date().getFullYear()} Master Room Members ·
                <a href="${BASE_URL}" style="color:#7c6af7;text-decoration:none;">masterroommembers.com</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const btn = (href: string, label: string) => `
  <table cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      <td align="center" style="background:linear-gradient(135deg,#7c6af7,#a78bfa);border-radius:10px;">
        <a href="${href}" style="display:inline-block;padding:14px 32px;color:#fff;font-weight:600;font-size:15px;text-decoration:none;border-radius:10px;">
          ${label}
        </a>
      </td>
    </tr>
  </table>
`;

// ── Templates ─────────────────────────────────────────────────────────────────

export function templateBoasVindas({
  firstName,
  email,
  tempPassword,
}: {
  firstName:    string;
  email:        string;
  tempPassword: string;
}) {
  const html = wrapper(`
    <h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Bem-vindo, ${firstName}! 🎉</h1>
    <p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
      A sua conta no <strong style="color:#fff;">Master Room Members</strong> foi criada com sucesso.
      Já pode aceder aos seus cursos.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#12121c;border-radius:10px;border:1px solid #2a2a3a;padding:20px;margin-bottom:24px;">
      <tr><td style="padding:6px 0;">
        <span style="color:#666;font-size:13px;">E-mail</span><br/>
        <strong style="color:#fff;font-size:15px;">${email}</strong>
      </td></tr>
      <tr><td style="padding:6px 0;">
        <span style="color:#666;font-size:13px;">Senha temporária</span><br/>
        <strong style="color:#a78bfa;font-size:18px;letter-spacing:2px;">${tempPassword}</strong>
      </td></tr>
    </table>

    <p style="color:#f59e0b;font-size:13px;margin:0 0 24px;">
      ⚠️ Por segurança, altere a sua senha após o primeiro acesso em Perfil → Alterar senha.
    </p>

    ${btn(`${BASE_URL}/login`, "Aceder à plataforma")}

    <p style="color:#555570;font-size:12px;margin:24px 0 0;">
      Se não reconhece esta conta, ignore este email ou contacte o suporte.
    </p>
  `);

  return {
    subject: `Bem-vindo ao Master Room Members, ${firstName}!`,
    html,
  };
}

export function templateRecuperacaoSenha({
  firstName,
  resetToken,
}: {
  firstName:  string;
  resetToken: string;
}) {
  const link = `${BASE_URL}/redefinir-senha?token=${resetToken}`;

  const html = wrapper(`
    <h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Recuperação de senha</h1>
    <p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
      Olá, <strong style="color:#fff;">${firstName}</strong>!<br/>
      Recebemos um pedido para redefinir a senha da sua conta.
      Clique no botão abaixo para criar uma nova senha.
    </p>

    ${btn(link, "Redefinir minha senha")}

    <p style="color:#666;font-size:13px;margin:0 0 8px;">
      Ou copie e cole este link no seu browser:
    </p>
    <p style="color:#a78bfa;font-size:12px;word-break:break-all;margin:0 0 24px;">
      ${link}
    </p>

    <p style="color:#f59e0b;font-size:13px;margin:0 0 0;">
      ⚠️ Este link expira em <strong>2 horas</strong>. Se não pediu esta alteração, ignore este email.
    </p>
  `);

  return {
    subject: "Redefinição de senha — Master Room Members",
    html,
  };
}

export function templateAcessoLiberado({
  firstName,
  cursoTitle,
  campoName,
}: {
  firstName:  string;
  cursoTitle: string;
  campoName:  string;
}) {
  const html = wrapper(`
    <h1 style="color:#fff;font-size:24px;margin:0 0 8px;">Acesso liberado! 🚀</h1>
    <p style="color:#a0a0c0;font-size:15px;margin:0 0 24px;">
      Olá, <strong style="color:#fff;">${firstName}</strong>!<br/>
      O seu acesso ao curso foi confirmado. Pode começar agora mesmo.
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#12121c;border-radius:10px;border:1px solid #2a2a3a;padding:20px;margin-bottom:24px;">
      <tr><td style="padding:6px 0;">
        <span style="color:#666;font-size:13px;">Campo</span><br/>
        <strong style="color:#a78bfa;font-size:15px;">${campoName}</strong>
      </td></tr>
      <tr><td style="padding:6px 0;">
        <span style="color:#666;font-size:13px;">Curso</span><br/>
        <strong style="color:#fff;font-size:15px;">${cursoTitle}</strong>
      </td></tr>
    </table>

    ${btn(`${BASE_URL}/student/dashboard`, "Ir para os meus cursos")}

    <p style="color:#555570;font-size:12px;margin:24px 0 0;">
      Bom estudo! Estamos aqui se precisar de ajuda.
    </p>
  `);

  return {
    subject: `Acesso liberado: ${cursoTitle}`,
    html,
  };
}
