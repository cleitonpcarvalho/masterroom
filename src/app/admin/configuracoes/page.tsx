import { requireAdmin } from "@/actions/admin/_auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPlatformConfig } from "@/actions/admin/configuracao.actions";
import { IntegrationConfigCard, type FieldDef } from "@/components/admin/integracoes/IntegrationConfigCard";
import { ChangePasswordForm } from "@/components/admin/configuracoes/ChangePasswordForm";
import Link from "next/link";
import { Globe, Mail, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const metadata = { title: "Configurações" };
export const dynamic  = "force-dynamic";

const PLATFORM_FIELDS: FieldDef[] = [
  {
    key:         "platformName",
    label:       "Nome da Plataforma",
    placeholder: "Master Room Members",
  },
  {
    key:         "platformUrl",
    label:       "URL da Plataforma",
    placeholder: "https://members.masterroom.com.br",
    hint:        "URL base usada em links de email e redirecionamentos.",
  },
  {
    key:         "supportEmail",
    label:       "Email de Suporte",
    placeholder: "suporte@masterroom.com.br",
    hint:        "Exibido para alunos em casos de problema de acesso.",
  },
  {
    key:         "logoUrl",
    label:       "URL do Logotipo",
    placeholder: "https://pub-….r2.dev/logo.png",
    hint:        "Logo exibido nos emails enviados pela plataforma.",
  },
];

export default async function ConfiguracoesPage() {
  const session        = await requireAdmin();
  const platformConfig = await getPlatformConfig();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Configurações"
        description="Gerencie as configurações gerais da plataforma e seu acesso de administrador."
      />

      {/* Platform settings */}
      <section className="space-y-3">
        <h2 className="text-heading-sm">Dados da Plataforma</h2>
        <div className="max-w-md">
          <IntegrationConfigCard
            integration={platformConfig}
            fields={PLATFORM_FIELDS}
            icon={<Globe size={16} className="text-content-muted" />}
          />
        </div>
      </section>

      {/* Email Provider */}
      <section className="space-y-3">
        <h2 className="text-heading-sm">Provedor de Email</h2>
        <Link href="/admin/configuracoes/email-provider">
          <Card padding="md" className="max-w-md hover:border-primary/30 hover:shadow-glow-sm transition-all cursor-pointer group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Mail size={18} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-content-primary group-hover:text-primary transition-colors">
                    Provedor de Email Transacional
                  </p>
                  <p className="text-xs text-content-muted mt-0.5">
                    Escolha entre Resend e Postmark
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-content-muted group-hover:text-primary transition-colors" />
            </div>
          </Card>
        </Link>
      </section>

      {/* Admin account */}
      <section className="space-y-3">
        <h2 className="text-heading-sm">Conta do Administrador</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
          {/* Info card */}
          <div className="rounded-xl bg-surface-raised border border-border-subtle p-4 space-y-3">
            <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide">Perfil</p>
            <div className="space-y-2">
              <div>
                <p className="text-[11px] text-content-muted">Nome</p>
                <p className="text-sm font-medium text-content-primary">{session.user.name ?? "—"}</p>
              </div>
              <div>
                <p className="text-[11px] text-content-muted">Email</p>
                <p className="text-sm font-medium text-content-primary">{session.user.email}</p>
              </div>
              <div>
                <p className="text-[11px] text-content-muted">Função</p>
                <p className="text-sm font-medium text-content-primary capitalize">{session.user.role?.toLowerCase() ?? "admin"}</p>
              </div>
            </div>
          </div>

          {/* Change password */}
          <ChangePasswordForm />
        </div>
      </section>
    </div>
  );
}
