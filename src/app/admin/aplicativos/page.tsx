import { getApps } from "@/actions/admin/app.actions";
import { AppList } from "@/components/admin/aplicativos/AppList";

export const metadata = { title: "Aplicativos" };
export const dynamic  = "force-dynamic";

export default async function AplicativosPage() {
  const apps = await getApps();
  return <AppList apps={apps} />;
}
