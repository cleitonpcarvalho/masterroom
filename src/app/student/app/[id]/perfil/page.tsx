// Perfil — reutiliza dados do perfil existente da área de membros
import { notFound } from "next/navigation";
import { getMyPerfil } from "@/actions/student/student.actions";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProfileForm } from "@/components/student/ProfileForm";
import { CalendarDays, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AppPerfilPage() {
  const student = await getMyPerfil();
  if (!student) notFound();

  return (
    <div className="flex flex-col min-h-[calc(100vh-7rem)]">
      {/* Section title */}
      <div className="px-4 pt-5 pb-3 border-b border-border-subtle">
        <h1 className="text-base font-bold text-content-primary">Meu Perfil</h1>
        <p className="text-xs text-content-muted mt-0.5">
          Gerencie as suas informações pessoais
        </p>
      </div>

      <div className="p-4 space-y-4">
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

          <ProfileForm student={student} idioma="PT" />
        </Card>
      </div>
    </div>
  );
}
