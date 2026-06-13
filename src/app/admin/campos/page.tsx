import { getCampos } from "@/actions/admin/campo.actions";
import { CampoList } from "@/components/admin/campos/CampoList";

export const metadata = { title: "Campos" };
export const dynamic  = "force-dynamic";

export default async function CamposPage() {
  const campos = await getCampos();
  return <CampoList campos={campos} />;
}
