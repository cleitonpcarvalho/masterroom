import { notFound } from "next/navigation";
import Link from "next/link";
import { getAlunoById, getAllCursosForAccess } from "@/actions/admin/aluno.actions";
import { getCampos } from "@/actions/admin/campo.actions";
import { AcessoManager } from "@/components/admin/alunos/AcessoManager";
import { CursosManager } from "@/components/admin/alunos/CursosManager";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ChevronLeft, Phone, AtSign, Link2 } from "lucide-react";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const aluno = await getAlunoById(params.id);
  const name  = aluno?.profile ? `${aluno.profile.firstName} ${aluno.profile.lastName}` : aluno?.email;
  return { title: name ?? "Aluno" };
}

export default async function AlunoDetailPage({ params }: { params: { id: string } }) {
  const [aluno, campos, allCursos] = await Promise.all([
    getAlunoById(params.id),
    getCampos(),
    getAllCursosForAccess(),
  ]);

  if (!aluno) notFound();

  const name = aluno.profile
    ? `${aluno.profile.firstName} ${aluno.profile.lastName}`
    : aluno.email;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-content-muted">
        <Link href="/admin/alunos" className="hover:text-content-primary transition-colors flex items-center gap-1">
          <ChevronLeft size={14} /> Alunos
        </Link>
        <span>/</span>
        <span className="text-content-primary">{name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile */}
        <div className="space-y-4">
          <Card padding="md">
            <div className="flex flex-col items-center text-center gap-3">
              <Avatar
                src={aluno.avatar?.url}
                name={name}
                size="xl"
              />
              <div>
                <h2 className="text-title">{name}</h2>
                <p className="text-xs text-content-muted">{aluno.email}</p>
              </div>
              <Badge variant={aluno.isActive ? "success" : "neutral"} size="sm" dot>
                {aluno.isActive ? "Ativo" : "Inativo"}
              </Badge>
            </div>
          </Card>

          {/* Contact */}
          {aluno.profile && (
            <Card padding="md" className="space-y-3">
              <p className="text-label">Contato</p>
              {aluno.profile.whatsapp && (
                <div className="flex items-center gap-2 text-sm text-content-secondary">
                  <Phone size={13} className="text-content-muted" />
                  {aluno.profile.whatsapp}
                </div>
              )}
              {aluno.profile.instagram && (
                <div className="flex items-center gap-2 text-sm text-content-secondary">
                  <AtSign size={13} className="text-content-muted" />
                  {aluno.profile.instagram}
                </div>
              )}
              {aluno.profile.facebook && (
                <div className="flex items-center gap-2 text-sm text-content-secondary">
                  <Link2 size={13} className="text-content-muted" />
                  {aluno.profile.facebook}
                </div>
              )}
            </Card>
          )}

          {/* Stripe */}
          {aluno.stripeData && (
            <Card padding="md" className="space-y-2">
              <p className="text-label">Stripe</p>
              <p className="text-xs text-content-muted font-mono break-all">
                {aluno.stripeData.stripeCustomerId}
              </p>
            </Card>
          )}

          <Card padding="md">
            <p className="text-label mb-2">Cadastro</p>
            <p className="text-xs text-content-muted">
              {new Date(aluno.createdAt).toLocaleDateString("pt-BR", {
                day: "2-digit", month: "long", year: "numeric",
              })}
            </p>
          </Card>
        </div>

        {/* Right: Access Manager + Cursos */}
        <div className="lg:col-span-2 space-y-6">
          <Card padding="md">
            <AcessoManager
              studentId={aluno.id}
              acessos={aluno.fieldAccess as Parameters<typeof AcessoManager>[0]["acessos"]}
              campos={campos}
            />
          </Card>

          {/* Cursos com acesso */}
          <Card padding="md">
            <CursosManager
              studentId={aluno.id}
              courseAccess={aluno.courseAccess as Parameters<typeof CursosManager>[0]["courseAccess"]}
              allCursos={allCursos}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
