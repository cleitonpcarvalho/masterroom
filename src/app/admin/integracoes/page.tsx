import Link from "next/link";
import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { CreditCard, Mail, ArrowRight } from "lucide-react";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { IntegrationType } from "@prisma/client";

export const metadata = { title: "Integrações" };
export const dynamic  = "force-dynamic";

const INTEGRACOES: {
  slug:  string;
  name:  string;
  type:  IntegrationType;
  desc:  string;
  href:  string;
  icon:  React.ReactNode;
  badge?: string;
}[] = [
  { slug: "stripe",         name: "Stripe",         type: "PAYMENT",         desc: "Pagamentos e webhooks.",                          href: "/admin/stripe",          icon: <CreditCard size={18} className="text-content-muted" /> },
  { slug: "resend",         name: "Resend",         type: "EMAIL_MARKETING", desc: "Email transacional — senhas, boas-vindas.",       href: "/admin/resend",          icon: <Mail size={18} className="text-content-muted" />, badge: "Transacional" },
  { slug: "postmark",       name: "Postmark",       type: "EMAIL_MARKETING", desc: "Email transacional — 15 anos de reputação.",      href: "/admin/postmark",        icon: <Mail size={18} className="text-content-muted" />, badge: "Transacional" },
  { slug: "activecampaign", name: "ActiveCampaign", type: "CRM",             desc: "CRM, automações e email marketing.",              href: "/admin/email-marketing", icon: <Mail size={18} className="text-content-muted" /> },
  { slug: "convertkit",     name: "ConvertKit",     type: "EMAIL_MARKETING", desc: "Email marketing para criadores.",                 href: "/admin/email-marketing", icon: <Mail size={18} className="text-content-muted" /> },
  { slug: "mailchimp",      name: "Mailchimp",      type: "EMAIL_MARKETING", desc: "Listas e automações de email.",                  href: "/admin/email-marketing", icon: <Mail size={18} className="text-content-muted" /> },
  { slug: "brevo",          name: "Brevo",          type: "EMAIL_MARKETING", desc: "Email transacional e marketing.",                href: "/admin/email-marketing", icon: <Mail size={18} className="text-content-muted" /> },
];

export default async function IntegracoesPage() {
  await requireAdmin();

  const integrations = await Promise.all(
    INTEGRACOES.map((i) =>
      getIntegrationConfig(i.slug, { name: i.name, type: i.type }).catch(() => null),
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrações"
        description="Conecte a plataforma a serviços externos."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {INTEGRACOES.map((int, idx) => {
          const cfg = integrations[idx];
          const hasCredentials = cfg
            ? Object.values(cfg.credentials).some((v) => v.trim() !== "")
            : false;
          const isActive = cfg?.isActive ?? false;

          return (
            <Link key={int.slug} href={int.href}>
              <Card padding="md" className="space-y-3 h-full hover:border-primary/30 hover:shadow-glow-sm transition-all duration-200 cursor-pointer group">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-surface-elevated flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    {int.icon}
                  </div>
                  <Badge
                    variant={isActive && hasCredentials ? "success" : "neutral"}
                    size="sm"
                    dot={isActive && hasCredentials}
                  >
                    {isActive && hasCredentials ? "Ativo" : hasCredentials ? "Configurado" : "Não configurado"}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-title group-hover:text-primary transition-colors">{int.name}</h3>
                  <p className="text-xs text-content-muted mt-0.5">{int.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <Badge variant="neutral" size="sm">{int.type}</Badge>
                  <ArrowRight size={14} className="text-content-muted group-hover:text-primary transition-colors" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
