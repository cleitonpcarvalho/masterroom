import Link from "next/link";
import { Smartphone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { AppPhoneCard } from "@/components/shared/AppPhoneCard";
import { getMyApps } from "@/actions/student/student.actions";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Meus Aplicativos" };

export default async function MeusAppsPage() {
  const [apps, idioma] = await Promise.all([getMyApps(), getIdiomaFromSession()]);
  const isES = idioma === "ES";

  return (
    <div className="space-y-6">
      <PageHeader
        title={isES ? "Mis Aplicativos" : "Meus Aplicativos"}
        description={isES
          ? "Accede a tus aplicaciones interactivas de contenido."
          : "Aceda às suas aplicações interativas de conteúdo."}
      />

      {apps.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-center gap-4 py-16">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Smartphone size={32} className="text-primary" />
          </div>
          <div className="text-center">
            <p className="text-title">{isES ? "Sin aplicativos disponibles aún" : "Nenhum aplicativo disponível ainda"}</p>
            <p className="text-sm text-content-muted mt-1">
              {isES ? "Cuando adquieras un aplicativo, aparecerá aquí." : "Quando adquirir um aplicativo, ele aparecerá aqui."}
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {apps.map((app) => (
            <Link key={app.id} href={`/student/app/${app.id}`} className="group flex justify-center">
              <AppPhoneCard
                name={app.name}
                description={app.description}
                imageUrl={app.imageUrl}
                actionLabel={isES ? "Abrir →" : "Abrir →"}
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
