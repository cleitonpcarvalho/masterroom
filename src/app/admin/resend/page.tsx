import { requireAdmin } from "@/actions/admin/_auth";
import { prisma } from "@/lib/db/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Mail, Send, Webhook, CheckCircle2, XCircle } from "lucide-react";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { IntegrationConfigCard, type FieldDef } from "@/components/admin/integracoes/IntegrationConfigCard";
import { getEmailTemplates } from "@/actions/admin/email-template.actions";
import { TemplateEditor } from "@/components/admin/email-templates/TemplateEditor";

export const metadata = { title: "Resend" };
export const dynamic  = "force-dynamic";

const RESEND_FIELDS: FieldDef[] = [
  {
    key:         "apiKey",
    label:       "API Key",
    placeholder: "re_xxxxxxxxxxxxxxxxxxxx",
    secret:      true,
    hint:        "Gerado em resend.com → API Keys. Começa sempre com re_",
  },
  {
    key:         "fromEmail",
    label:       "E-mail de Envio (From)",
    placeholder: "no-reply@seudominio.com",
    hint:        "Deve pertencer a um domínio verificado no Resend → Domains.",
  },
  {
    key:         "fromName",
    label:       "Nome de Envio (From Name)",
    placeholder: "Master Room Members",
    hint:        "Nome que aparece no campo 'De' do e-mail recebido pelo aluno.",
  },
  {
    key:         "replyTo",
    label:       "Reply-To (opcional)",
    placeholder: "suporte@seudominio.com",
    hint:        "Quando o aluno responde ao e-mail, a resposta vai para este endereço.",
  },
  {
    key:         "webhookSecret",
    label:       "Webhook Signing Secret",
    placeholder: "whsec_xxxxxxxxxxxxxxxxxxxx",
    secret:      true,
    hint:        "Gerado em resend.com → Webhooks. Usado para verificar a autenticidade dos eventos recebidos.",
  },
  {
    key:         "acessoLiberadoDelay",
    label:       "Delay do email 'Boas Vindas' (minutos)",
    placeholder: "5",
    hint:        "Minutos de espera após o email de boas-vindas para enviar o email de acesso liberado. Ex: 5 ou 10.",
  },
];

export default async function ResendPage() {
  await requireAdmin();

  const [resendIntegration, templates] = await Promise.all([
    getIntegrationConfig("resend", {
      name:        "Resend",
      type:        "EMAIL_MARKETING",
      description: "Email transacional — boas-vindas, recuperação de senha e notificações.",
    }),
    getEmailTemplates(),
  ]);

  const apiKey    = resendIntegration.credentials["apiKey"]    ?? "";
  const fromEmail = resendIntegration.credentials["fromEmail"] ?? "";
  const isActive  = resendIntegration.isActive && !!apiKey && !!fromEmail;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resend"
        description="Email transacional — boas-vindas, recuperação de senha e notificações do sistema."
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="md" className="space-y-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Mail size={18} className="text-primary" />
          </div>
          <p className="text-2xl font-bold text-content-primary">—</p>
          <p className="text-xs text-content-muted">Emails enviados</p>
        </Card>

        <Card padding="md" className="space-y-2">
          <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
            <Send size={18} className="text-success" />
          </div>
          <p className="text-2xl font-bold text-content-primary">—</p>
          <p className="text-xs text-content-muted">Entregues</p>
        </Card>

        <Card padding="md" className="space-y-2">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center">
            <Webhook size={18} className="text-secondary" />
          </div>
          <p className="text-2xl font-bold text-content-primary">—</p>
          <p className="text-xs text-content-muted">Eventos recebidos</p>
        </Card>
      </div>

      {/* Configuração */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Formulário de configuração */}
        <div className="lg:col-span-2">
          <IntegrationConfigCard
            integration={resendIntegration}
            fields={RESEND_FIELDS}
            icon={<Mail size={16} className="text-content-muted" />}
          />
        </div>

        {/* Painel de estado + guia */}
        <div className="space-y-4">

          {/* Estado actual */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Estado da integração</p>
            <div className="space-y-2">
              {[
                { label: "API Key",         ok: !!apiKey },
                { label: "E-mail de envio", ok: !!fromEmail },
                { label: "Webhook Secret",  ok: !!resendIntegration.credentials["webhookSecret"] },
                { label: "Integração ativa",ok: isActive },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between text-xs">
                  <span className="text-content-secondary">{item.label}</span>
                  {item.ok
                    ? <span className="flex items-center gap-1 text-success"><CheckCircle2 size={12} /> OK</span>
                    : <span className="flex items-center gap-1 text-content-muted"><XCircle size={12} /> Em falta</span>
                  }
                </div>
              ))}
            </div>
          </Card>

          {/* Guia de configuração */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Como configurar</p>
            <ol className="space-y-2 text-xs text-content-secondary list-none">
              {[
                "Crie conta em resend.com",
                "Vá a Domains → Add Domain → adicione e verifique o seu domínio",
                "Vá a API Keys → Create API Key → copie a chave",
                "Cole a API Key e o e-mail de envio aqui",
                "Vá a Webhooks → Add Webhook → URL: seudominio.com/api/resend/webhook",
                "Selecione os eventos: email.sent, email.delivered, email.bounced, email.complained",
                "Copie o Signing Secret e cole no campo acima",
                "Ative a integração e guarde",
              ].map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-[10px] flex items-center justify-center shrink-0 font-bold mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>

          {/* Emails transacionais que serão enviados */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Emails configurados</p>
            <div className="space-y-2">
              {[
                { name: "Boas-vindas",          status: "pendente" },
                { name: "Recuperação de senha", status: "pendente" },
                { name: "Confirmação de compra",status: "pendente" },
                { name: "Acesso liberado",       status: "pendente" },
              ].map((email) => (
                <div key={email.name} className="flex items-center justify-between text-xs">
                  <span className="text-content-secondary">{email.name}</span>
                  <Badge variant="neutral" size="sm">Em breve</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Templates de Email */}
      <div className="space-y-4">
        <div>
          <h2 className="text-heading-sm">Templates de Email</h2>
          <p className="text-sm text-content-secondary mt-0.5">
            Edite o assunto e o corpo de cada email. Use as variáveis disponíveis para personalizar.
          </p>
        </div>

        <div className="space-y-4">
          {templates.map((template) => (
            <Card key={template.id} padding="md">
              <TemplateEditor template={template} />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
