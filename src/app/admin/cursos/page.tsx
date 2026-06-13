import { getCursos } from "@/actions/admin/curso.actions";
import { getCampos } from "@/actions/admin/campo.actions";
import { CursoList } from "@/components/admin/cursos/CursoList";

export const metadata = { title: "Cursos" };
export const dynamic  = "force-dynamic";

export default async function CursosPage() {
  const [cursos, campos] = await Promise.all([getCursos(), getCampos()]);
  return (
    <CursoList
      cursos={cursos as Parameters<typeof CursoList>[0]["cursos"]}
      campos={campos}
    />
  );
}
