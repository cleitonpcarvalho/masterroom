import { notFound } from "next/navigation";
import { getAppById, getDestinationOptions, getFieldsForSelect } from "@/actions/admin/app.actions";
import { getAppUpdates } from "@/actions/admin/update.actions";
import { AppEditor } from "@/components/admin/aplicativos/AppEditor";

export const dynamic  = "force-dynamic";
export async function generateMetadata() {
  return { title: "Editar Aplicativo" };
}

export default async function EditAppPage({ params }: { params: { id: string } }) {
  const [app, destOptions, updates, fields] = await Promise.all([
    getAppById(params.id),
    getDestinationOptions(),
    getAppUpdates(params.id),
    getFieldsForSelect(),
  ]);
  if (!app) notFound();
  return <AppEditor app={app} destOptions={destOptions} updates={updates} fields={fields} />;
}
