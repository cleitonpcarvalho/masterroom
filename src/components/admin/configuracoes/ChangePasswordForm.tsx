"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, KeyRound, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { changeAdminPassword } from "@/actions/admin/configuracao.actions";

export function ChangePasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [current,  setCurrent]  = useState("");
  const [next,     setNext]     = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showPwd,  setShowPwd]  = useState(false);
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setToast(null);

    if (next !== confirm) {
      setToast({ ok: false, msg: "As senhas não coincidem." });
      return;
    }
    if (next.length < 6) {
      setToast({ ok: false, msg: "A nova senha deve ter pelo menos 6 caracteres." });
      return;
    }

    startTransition(async () => {
      const result = await changeAdminPassword(current, next);
      setToast(result.success
        ? { ok: true,  msg: result.message }
        : { ok: false, msg: result.error });
      if (result.success) {
        setCurrent(""); setNext(""); setConfirm("");
      }
    });
  }

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-surface-elevated flex items-center justify-center">
          <KeyRound size={16} className="text-content-muted" />
        </div>
        <h3 className="text-title">Alterar Senha</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {[
          { label: "Senha atual",          value: current,  set: setCurrent },
          { label: "Nova senha",           value: next,     set: setNext    },
          { label: "Confirmar nova senha", value: confirm,  set: setConfirm },
        ].map(({ label, value, set }) => (
          <div key={label}>
            <label className="text-xs font-medium text-content-secondary block mb-1">{label}</label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                value={value}
                onChange={(e) => set(e.target.value)}
                required
                className="w-full h-9 bg-surface-interactive border border-border-default rounded-lg text-xs text-content-primary px-3 pr-8 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary transition-colors"
              >
                {showPwd ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
          </div>
        ))}

        {toast && (
          <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
            toast.ok
              ? "bg-success/10 border-success/20 text-success"
              : "bg-danger/10  border-danger/20  text-danger"
          }`}>
            {toast.ok ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
            {toast.msg}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gradient-primary text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
        >
          {isPending
            ? <><Loader2 size={13} className="animate-spin" /> Salvando…</>
            : <><KeyRound size={13} /> Alterar Senha</>}
        </button>
      </form>
    </Card>
  );
}
