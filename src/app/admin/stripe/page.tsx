import { requireAdmin } from "@/actions/admin/_auth";
import { prisma } from "@/lib/db/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CreditCard, Webhook, FileText, Users } from "lucide-react";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { IntegrationConfigCard, type FieldDef } from "@/components/admin/integracoes/IntegrationConfigCard";

export const metadata = { title: "Stripe" };
export const dynamic  = "force-dynamic";

const STRIPE_FIELDS: FieldDef[] = [
  {
    key:         "secretKey",
    label:       "Secret Key",
    placeholder: "sk_live_…",
    secret:      true,
    hint:        "Nunca exponha esta chave publicamente.",
  },
  {
    key:         "publishableKey",
    label:       "Publishable Key",
    placeholder: "pk_live_…",
  },
  {
    key:         "webhookSecret",
    label:       "Webhook Secret",
    placeholder: "whsec_…",
    secret:      true,
    hint:        "Gerado no painel Stripe → Webhooks.",
  },
];

export default async function StripePage() {
  await requireAdmin();

  const [customers, subscriptions, webhookLogs, stripeIntegration] = await Promise.all([
    prisma.stripeCustomerData.count(),
    prisma.stripeSubscription.count(),
    prisma.stripeWebhookLog.count(),
    getIntegrationConfig("stripe", { name: "Stripe", type: "PAYMENT", description: "Pagamentos e assinaturas via Stripe." }),
  ]);

  const recentLogs = await prisma.stripeWebhookLog.findMany({
    take:    10,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stripe"
        description="Pagamentos, assinaturas e webhooks."
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Customers",    value: customers,      icon: Users,      color: "text-primary",   bg: "bg-primary/10" },
          { label: "Assinaturas",  value: subscriptions,  icon: CreditCard, color: "text-secondary", bg: "bg-secondary/10" },
          { label: "Webhook Logs", value: webhookLogs,    icon: Webhook,    color: "text-tertiary",  bg: "bg-tertiary/10" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} padding="md">
            <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center mb-3`}>
              <Icon size={16} className={color} />
            </div>
            <p className="text-2xl font-bold text-content-primary">{value}</p>
            <p className="text-xs text-content-muted mt-0.5">{label}</p>
          </Card>
        ))}
      </div>

      {/* API Config */}
      <div>
        <h2 className="text-heading-sm mb-3">Configuração de API</h2>
        <div className="max-w-md">
          <IntegrationConfigCard
            integration={stripeIntegration}
            fields={STRIPE_FIELDS}
            icon={<CreditCard size={16} className="text-content-muted" />}
          />
        </div>
      </div>

      {/* Webhook Logs */}
      <div className="space-y-3">
        <h2 className="text-heading-sm">Webhook Logs Recentes</h2>
        <div className="rounded-xl border border-border-subtle overflow-hidden">
          {recentLogs.length === 0 ? (
            <div className="p-10 text-center">
              <FileText size={32} className="text-content-muted mx-auto mb-2" />
              <p className="text-sm text-content-muted">Nenhum webhook recebido ainda.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-raised border-b border-border-subtle">
                  <th className="text-left px-4 py-3 text-label">Evento</th>
                  <th className="text-left px-4 py-3 text-label hidden md:table-cell">Event ID</th>
                  <th className="text-left px-4 py-3 text-label">Status</th>
                  <th className="text-left px-4 py-3 text-label hidden sm:table-cell">Data</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log, i) => (
                  <tr key={log.id} className={`border-b border-border-subtle last:border-0 ${i % 2 === 0 ? "bg-surface-base" : "bg-surface-raised/50"}`}>
                    <td className="px-4 py-3 font-medium text-content-primary">{log.eventType}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <code className="text-xs text-content-muted">{log.eventId.slice(0, 20)}...</code>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={log.processed ? "success" : log.error ? "danger" : "warning"} size="sm">
                        {log.processed ? "OK" : log.error ? "Erro" : "Pendente"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-xs text-content-muted">
                      {new Date(log.createdAt).toLocaleString("pt-BR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
