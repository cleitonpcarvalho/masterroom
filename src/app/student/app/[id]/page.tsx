import { notFound } from "next/navigation";
import { getAppForStudent } from "@/actions/admin/app.actions";
import { AppHome } from "@/components/student/app/AppHome";

export const dynamic = "force-dynamic";

export default async function AppInicioPage({ params }: { params: { id: string } }) {
  const app = await getAppForStudent(params.id);
  if (!app) notFound();
  return <AppHome app={app} />;
}
