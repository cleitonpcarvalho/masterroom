import { getAlunos } from "@/actions/admin/aluno.actions";
import { AlunoList } from "@/components/admin/alunos/AlunoList";

export const metadata = { title: "Alunos" };
export const dynamic  = "force-dynamic";

export default async function AlunosPage() {
  const alunos = await getAlunos();
  return (
    <AlunoList
      alunos={alunos.map((a) => ({
        ...a,
        fieldAccess: a.fieldAccess,
        _count: a._count,
      }))}
    />
  );
}
