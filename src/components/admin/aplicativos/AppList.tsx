"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Smartphone, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { AppPhoneCard } from "@/components/shared/AppPhoneCard";
import { createApp, deleteApp } from "@/actions/admin/app.actions";
import { ToastContainer, useToast } from "@/components/admin/shared/Toast";

type App = {
  id: string; name: string; slug: string; description?: string | null;
  imageUrl?: string | null; isActive: boolean; sortOrder: number;
  _count: { banners: number; cards: number };
};

export function AppList({ apps }: { apps: App[] }) {
  const router = useRouter();
  const { toasts, show, remove } = useToast();
  const [isPending, start] = useTransition();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName]             = useState("");
  const [deleteId, setDeleteId]     = useState<string | null>(null);

  function handleCreate() {
    if (!name.trim()) return;
    start(async () => {
      const r = await createApp({ name: name.trim() });
      if (r.success && r.data) {
        show("Aplicativo criado!", "success");
        setName("");
        setShowCreate(false);
        router.push(`/admin/aplicativos/${r.data.id}`);
      } else {
        show("Erro ao criar.", "error");
      }
    });
  }

  function handleDelete(id: string) {
    start(async () => {
      const r = await deleteApp(id);
      if (r.success) { show("Aplicativo removido.", "success"); router.refresh(); }
      else           { show("Erro ao remover.", "error"); }
      setDeleteId(null);
    });
  }

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={remove} />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-heading-md">Aplicativos</h1>
          <p className="text-sm text-content-secondary mt-0.5">{apps.length} aplicativo(s)</p>
        </div>
        <Button size="sm" leftIcon={<Plus size={14} />} onClick={() => setShowCreate(true)}>
          Criar Aplicativo
        </Button>
      </div>

      {/* Quick create */}
      {showCreate && (
        <div className="mb-6 p-4 rounded-xl bg-surface-elevated border border-border-default space-y-3">
          <p className="text-sm font-semibold text-content-primary">Novo Aplicativo</p>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Nome do aplicativo..."
              autoFocus
              className="flex-1 text-sm bg-surface-interactive border border-border-default rounded-lg px-3 py-2 text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary"
            />
            <Button size="sm" loading={isPending} onClick={handleCreate}>Criar</Button>
            <Button size="sm" variant="ghost" onClick={() => setShowCreate(false)}>Cancelar</Button>
          </div>
        </div>
      )}

      {apps.length === 0 ? (
        <div className="rounded-xl bg-surface-raised border border-border-subtle p-12 text-center">
          <Smartphone size={40} className="text-content-muted mx-auto mb-3" />
          <p className="text-sm font-medium text-content-primary mb-1">Nenhum aplicativo criado</p>
          <p className="text-xs text-content-muted mb-4">Crie o primeiro aplicativo da plataforma.</p>
          <Button size="sm" onClick={() => setShowCreate(true)} leftIcon={<Plus size={14} />}>
            Criar primeiro aplicativo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {apps.map((app) => (
            <div key={app.id} className="flex flex-col items-center gap-3">
              {/* Phone card — clicar vai para edição */}
              <button
                className="group w-full flex justify-center"
                onClick={() => router.push(`/admin/aplicativos/${app.id}`)}
              >
                <AppPhoneCard
                  name={app.name}
                  description={app.description}
                  imageUrl={app.imageUrl}
                  isActive={app.isActive}
                  showBadge
                  actionLabel="Editar →"
                />
              </button>

              {/* Contadores + ações */}
              <div className="w-full text-center space-y-2">
                <p className="text-[10px] text-content-muted">
                  {app._count.banners} banner · {app._count.cards} card
                </p>

                {deleteId === app.id ? (
                  <div className="flex gap-1 justify-center">
                    <button onClick={() => handleDelete(app.id)} disabled={isPending}
                      className="px-2 py-1 rounded text-[10px] bg-danger/10 text-danger hover:bg-danger/20 transition-colors disabled:opacity-50">
                      Confirmar
                    </button>
                    <button onClick={() => setDeleteId(null)}
                      className="px-2 py-1 rounded text-[10px] text-content-muted hover:bg-surface-elevated transition-colors">
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1 justify-center">
                    <button onClick={() => router.push(`/admin/aplicativos/${app.id}`)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                      <Pencil size={9} /> Editar
                    </button>
                    <button onClick={() => setDeleteId(app.id)}
                      className="p-1 rounded-lg text-content-muted hover:text-danger hover:bg-danger/10 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
