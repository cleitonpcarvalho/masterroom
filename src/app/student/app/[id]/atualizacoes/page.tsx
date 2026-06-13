import { getPublishedUpdates } from "@/actions/student/updates.actions";
import { UpdatesFeed } from "@/components/student/app/UpdatesFeed";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function AppAtualizacoesPage({ params }: Props) {
  const updates = await getPublishedUpdates(params.id);

  return (
    <div className="flex flex-col min-h-[calc(100vh-7rem)]">
      {/* Section title */}
      <div className="px-4 pt-5 pb-3 border-b border-border-subtle">
        <h1 className="text-base font-bold text-content-primary">Atualizações</h1>
        <p className="text-xs text-content-muted mt-0.5">Novidades e dicas exclusivas</p>
      </div>

      <UpdatesFeed updates={updates} />
    </div>
  );
}
