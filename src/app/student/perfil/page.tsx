import { notFound } from "next/navigation";
import { getMyPerfil } from "@/actions/student/student.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";
import { translations } from "@/lib/i18n/translations";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProfileForm } from "@/components/student/ProfileForm";
import { CalendarDays, ShieldCheck } from "lucide-react";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Meu Perfil" };

export default async function PerfilPage() {
  const [student, idioma] = await Promise.all([getMyPerfil(), getIdiomaFromSession()]);
  if (!student) notFound();

  const tx = translations[idioma];

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        title={tx.perfilTitle}
        description={tx.perfilDesc}
      />

      <Card padding="md" className="space-y-4">
        {/* Account meta */}
        <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-border-subtle">
          <div className="flex items-center gap-2 text-xs text-content-muted">
            <CalendarDays size={13} />
            Membro desde {new Date(student.createdAt).toLocaleDateString("pt-BR", {
              month: "long", year: "numeric",
            })}
          </div>
          <Badge variant={student.isActive ? "success" : "neutral"} size="sm" dot>
            {student.isActive ? "Conta ativa" : "Conta inativa"}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-content-muted ml-auto">
            <ShieldCheck size={13} className="text-success" />
            Dados seguros
          </div>
        </div>

        <ProfileForm student={student} idioma={idioma} />
      </Card>
    </div>
  );
}
