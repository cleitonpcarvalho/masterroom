import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Mail, Send, Webhook, CheckCircle2, XCircle } from "lucide-react";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { IntegrationConfigCard, type FieldDef } from "@/components/admin/integracoes/IntegrationConfigCard";
import { getEmailTemplates } from "@/actions/admin/email-template.actions";
import { TemplateEditor } from "@/components/admin/email-templates/TemplateEditor";

export const metadata = { title: "Postmark" };
export const dynamic  = "force-dynamic";

const POSTMARK_FIELDS: FieldDef[] = [
  {
    key:         "serverToken",
    label:       "Server API Token",
    placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    secret:      true,
    hint:        "Gerado em postmarkapp.com → Servers → API Tokens. Usado para envio de emails.",
  },
  {
    key:         "fromEmail",
    label:       "E-mail de Envio (From)",
    placeholder: "no-reply@seudominio.com",
    hint:        "Deve estar verificado em Postmark → Sender Signatures.",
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
    key:         "messageStream",
    label:       "Message Stream",
    placeholder: "outbound",
    hint:        "Stream de envio transacional. O padrão é 'outbound'. Criado em Postmark → Message Streams.",
  },
  {
    key:         "webhookToken",
    label:       "Webhook Auth Token",
    placeholder: "token-secreto",
    secret:      true,
    hint:        "Token para autenticar webhooks recebidos do Postmark (Bounce, Delivery, Spam, etc.).",
  },
  {
    key:         "acessoLiberadoDelay",
    label:       "Delay do email 'Boas Vindas' (minutos)",
    placeholder: "5",
    hint:        "Minutos de espera após o email de boas-vindas para enviar o email de acesso liberado.",
  },
];

export default async function PostmarkPage() {
  await requireAdmin();

  const [postmarkIntegration, templates] = await Promise.all([
    getIntegrationConfig("postmark", {
      name:        "Postmark",
      type:        "EMAIL_MARKETING",
      description: "Email transacional — entrega confiável com 15 anos de reputação.",
    }),
    getEmailTemplates(),
  ]);

  const serverToken = postmarkIntegration.credentials["serverToken"] ?? "";
  const fromEmail   = postmarkIntegration.credentials["fromEmail"]   ?? "";
  const isActive    = postmarkIntegration.isActive && !!serverToken && !!fromEmail;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Postmark"
        description="Email transacional com a melhor entregabilidade do mercado — 15 anos de reputação."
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

        {/* Formulário */}
        <div className="lg:col-span-2">
          <IntegrationConfigCard
            integration={postmarkIntegration}
            fields={POSTMARK_FIELDS}
            icon={<Mail size={16} className="text-content-muted" />}
          />
        </div>

        {/* Estado + Guia */}
        <div className="space-y-4">

          {/* Estado */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Estado da integração</p>
            <div className="space-y-2">
              {[
                { label: "Server Token",    ok: !!serverToken },
                { label: "E-mail de envio", ok: !!fromEmail },
                { label: "Webhook Token",   ok: !!postmarkIntegration.credentials["webhookToken"] },
                { label: "Message Stream",  ok: !!postmarkIntegration.credentials["messageStream"] },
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

          {/* Guia */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Como configurar</p>
            <ol className="space-y-2 text-xs text-content-secondary list-none">
              {[
                "Crie conta em postmarkapp.com",
                "Vá a Sender Signatures → adicione e verifique o seu domínio/email",
                "Vá a Servers → escolha ou crie um servidor",
                "Em API Tokens → copie o Server API Token",
                "Cole o token e o e-mail de envio aqui",
                "Em Message Streams → confirme o nome do stream (padrão: outbound)",
                "Em Webhooks → adicione a URL: seudominio.com/api/postmark/webhook",
                "Selecione: Delivery, Bounce, Spam Complaint, Open, Click",
                "Defina um Webhook Auth Token e cole no campo acima",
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

          {/* Vantagens */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Porquê Postmark?</p>
            <div className="space-y-2">
              {[
                "15 anos de reputação",
                "Melhor entregabilidade do mercado",
                "Primeira entrega garantida",
                "Suporte premium",
                "Logs detalhados por email",
              ].map((v) => (
                <div key={v} className="flex items-center gap-2 text-xs text-content-secondary">
                  <CheckCircle2 size={11} className="text-success shrink-0" />
                  {v}
                </div>
              ))}
            </div>
          </Card>

          {/* Emails configurados */}
          <Card padding="md" className="space-y-3">
            <p className="text-label">Emails configurados</p>
            <div className="space-y-2">
              {[
                "Boas-vindas",
                "Recuperação de senha",
                "Acesso liberado",
                "Novo curso adquirido",
              ].map((name) => (
                <div key={name} className="flex items-center justify-between text-xs">
                  <span className="text-content-secondary">{name}</span>
                  <Badge variant="neutral" size="sm">Usa templates</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Templates partilhados */}
      <div className="space-y-4">
        <div>
          <h2 className="text-heading-sm">Templates de Email</h2>
          <p className="text-sm text-content-secondary mt-0.5">
            Os templates são partilhados entre Postmark e Resend. Edite aqui ou em Resend — é o mesmo conteúdo.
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
