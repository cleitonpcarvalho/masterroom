import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { IntegrationConfigCard, type FieldDef } from "@/components/admin/integracoes/IntegrationConfigCard";
import { Mail } from "lucide-react";

export const metadata = { title: "Email Marketing" };
export const dynamic  = "force-dynamic";

const PROVIDERS: {
  slug:   string;
  name:   string;
  fields: FieldDef[];
}[] = [
  {
    slug: "postmark",
    name: "Postmark",
    fields: [
      {
        key:         "serverToken",
        label:       "Server API Token",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        secret:      true,
        hint:        "Enviado no header X-Postmark-Server-Token. Usado para envio de emails.",
      },
      {
        key:         "accountToken",
        label:       "Account API Token",
        placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        secret:      true,
        hint:        "Header X-Postmark-Account-Token. Necessário para gerenciar servers e domínios.",
      },
      {
        key:         "senderEmail",
        label:       "Sender Email (assinatura verificada)",
        placeholder: "no-reply@seudominio.com",
        hint:        "Deve estar verificado em Postmark → Sender Signatures.",
      },
      {
        key:         "senderName",
        label:       "Sender Name",
        placeholder: "Master Room Members",
      },
      {
        key:         "messageStream",
        label:       "Message Stream ID",
        placeholder: "outbound",
        hint:        "Stream transacional (padrão: outbound). Broadcast usa stream separado.",
      },
      {
        key:         "inboundAddress",
        label:       "Inbound Email Address",
        placeholder: "hash@inbound.postmarkapp.com",
        hint:        "Endereço Postmark para receber emails. Configure em Postmark → Inbound.",
      },
      {
        key:         "webhookToken",
        label:       "Webhook Auth Token",
        placeholder: "token-secreto",
        secret:      true,
        hint:        "Token para autenticar webhooks recebidos do Postmark (Bounce, Delivery, Open, Click, Spam, Inbound).",
      },
    ],
  },
  {
    slug: "mailchimp",
    name: "Mailchimp",
    fields: [
      { key: "apiKey",      label: "API Key",      placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx-us1", secret: true },
      { key: "audienceId",  label: "Audience ID",  placeholder: "abc123def4" },
      { key: "webhookUrl",  label: "Webhook URL",  placeholder: "https://hooks.example.com/mailchimp" },
    ],
  },
  {
    slug: "brevo",
    name: "Brevo (Sendinblue)",
    fields: [
      { key: "apiKey",       label: "API Key",       placeholder: "xkeysib-…", secret: true },
      { key: "listId",       label: "Lista ID",      placeholder: "5" },
      { key: "senderEmail",  label: "Sender Email",  placeholder: "no-reply@seudominio.com" },
    ],
  },
  {
    slug: "activecampaign",
    name: "ActiveCampaign",
    fields: [
      { key: "apiKey",  label: "API Key",  placeholder: "••••••••••••", secret: true },
      { key: "apiUrl",  label: "API URL",  placeholder: "https://suaconta.api-us1.com" },
      { key: "listId",  label: "List ID",  placeholder: "1" },
    ],
  },
  {
    slug: "convertkit",
    name: "ConvertKit",
    fields: [
      { key: "apiKey",  label: "API Key",  placeholder: "••••••••••••", secret: true },
      { key: "formId",  label: "Form ID",  placeholder: "1234567" },
    ],
  },
];

export default async function EmailMarketingPage() {
  await requireAdmin();

  const integrations = await Promise.all(
    PROVIDERS.map((p) =>
      getIntegrationConfig(p.slug, { name: p.name, type: "EMAIL_MARKETING", description: `Provedor de email: ${p.name}` }),
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email Marketing"
        description="Configure seu provedor de email para automações e campanhas."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {PROVIDERS.map((p, i) => (
          <IntegrationConfigCard
            key={p.slug}
            integration={integrations[i]}
            fields={p.fields}
            icon={<Mail size={16} className="text-content-muted" />}
          />
        ))}
      </div>
    </div>
  );
}
