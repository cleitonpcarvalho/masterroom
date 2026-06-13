import { requireAdmin } from "@/actions/admin/_auth";
import { getIntegrationConfig } from "@/actions/admin/integracao.actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmailProviderSelector } from "@/components/admin/email-provider/EmailProviderSelector";

export const metadata = { title: "Provedor de Email" };
export const dynamic  = "force-dynamic";

export default async function EmailProviderPage() {
  await requireAdmin();

  const [resend, postmark] = await Promise.all([
    getIntegrationConfig("resend",    { name: "Resend",    type: "EMAIL_MARKETING" }),
    getIntegrationConfig("postmark",  { name: "Postmark",  type: "EMAIL_MARKETING" }),
  ]);

  const resendOk    = resend.isActive    && !!resend.credentials["apiKey"];
  const postmarkOk  = postmark.isActive  && !!postmark.credentials["serverToken"];

  const activeProvider = postmarkOk ? "postmark" : resendOk ? "resend" : "none";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Provedor de Email Transacional"
        description="Escolha qual serviço envia os emails do sistema (boas-vindas, senha, acesso)."
      />
      <Card padding="md">
        <EmailProviderSelector
          activeProvider={activeProvider}
          resendOk={resendOk}
          postmarkOk={postmarkOk}
        />
      </Card>
    </div>
  );
}
