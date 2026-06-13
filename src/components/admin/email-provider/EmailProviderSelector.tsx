"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { setActiveEmailProvider } from "@/actions/admin/email-provider.actions";

type Provider = "resend" | "postmark" | "none";

interface Props {
  activeProvider: Provider;
  resendOk:       boolean;
  postmarkOk:     boolean;
}

export function EmailProviderSelector({ activeProvider, resendOk, postmarkOk }: Props) {
  const [selected, setSelected]   = useState<Provider>(activeProvider);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage]     = useState<{ text: string; type: "success" | "error" } | null>(null);

  const providers = [
    {
      id:    "resend" as Provider,
      name:  "Resend",
      desc:  "API moderna, fácil integração com Next.js. Boa entregabilidade.",
      ok:    resendOk,
      href:  "/admin/resend",
    },
    {
      id:    "postmark" as Provider,
      name:  "Postmark",
      desc:  "15 anos de reputação. Melhor entregabilidade do mercado.",
      ok:    postmarkOk,
      href:  "/admin/postmark",
    },
  ];

  function handleSave() {
    startTransition(async () => {
      const result = await setActiveEmailProvider(selected);
      setMessage(result.success
        ? { text: `Provedor activo: ${selected === "resend" ? "Resend" : "Postmark"}`, type: "success" }
        : { text: result.error ?? "Erro ao guardar.", type: "error" }
      );
      setTimeout(() => setMessage(null), 3000);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-label mb-1">Provedor activo</p>
        <p className="text-xs text-content-muted">
          Seleccione qual serviço envia os emails transacionais. O outro fica em standby.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {providers.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelected(p.id)}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              selected === p.id
                ? "border-primary bg-primary/5"
                : "border-border-subtle bg-surface-raised hover:border-primary/30"
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail size={18} className="text-primary" />
              </div>
              <div className="flex items-center gap-2">
                {p.ok
                  ? <span className="flex items-center gap-1 text-xs text-success"><CheckCircle2 size={12} /> Configurado</span>
                  : <span className="flex items-center gap-1 text-xs text-content-muted"><XCircle size={12} /> Não configurado</span>
                }
                {selected === p.id && (
                  <span className="px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-bold">ACTIVO</span>
                )}
              </div>
            </div>
            <p className="text-sm font-semibold text-content-primary">{p.name}</p>
            <p className="text-xs text-content-muted mt-1">{p.desc}</p>
            {!p.ok && (
              <a
                href={p.href}
                onClick={(e) => e.stopPropagation()}
                className="text-xs text-primary hover:underline mt-2 block"
              >
                Configurar →
              </a>
            )}
          </button>
        ))}
      </div>

      {message && (
        <p className={`text-xs px-3 py-2 rounded-lg border ${
          message.type === "success"
            ? "bg-success/10 border-success/20 text-success"
            : "bg-danger/10 border-danger/20 text-danger"
        }`}>
          {message.text}
        </p>
      )}

      <div className="flex justify-end">
        <Button size="sm" loading={isPending} onClick={handleSave} disabled={selected === "none"}>
          Guardar escolha
        </Button>
      </div>
    </div>
  );
}
