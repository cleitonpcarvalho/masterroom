"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Save, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { saveIntegrationConfig, type CredentialMap, type IntegrationConfig } from "@/actions/admin/integracao.actions";

export type FieldDef = {
  key:         string;   // credential key stored in DB (e.g. "apiKey")
  label:       string;   // display label (e.g. "API Key")
  placeholder?: string;
  secret?:     boolean;  // show eye toggle
  hint?:       string;   // small helper text below field
};

interface IntegrationConfigCardProps {
  integration: IntegrationConfig;
  fields:      FieldDef[];
  icon?:       React.ReactNode;
}

export function IntegrationConfigCard({ integration, fields, icon }: IntegrationConfigCardProps) {
  const [isPending, startTransition] = useTransition();
  const [creds, setCreds]   = useState<CredentialMap>(() => {
    const map: CredentialMap = {};
    for (const f of fields) map[f.key] = integration.credentials[f.key] ?? "";
    return map;
  });
  const [isActive, setIsActive] = useState(integration.isActive);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);

  function toggleReveal(key: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function handleSave() {
    setToast(null);
    startTransition(async () => {
      const result = await saveIntegrationConfig(integration.slug, creds, isActive);
      setToast(result.success
        ? { ok: true,  msg: result.message }
        : { ok: false, msg: result.error });
    });
  }

  const isConfigured = fields.some((f) => (creds[f.key] ?? "").trim() !== "");

  return (
    <Card padding="md" className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-surface-elevated flex items-center justify-center shrink-0">
            {icon}
          </div>
          <h3 className="text-title">{integration.name}</h3>
        </div>
        <Badge
          variant={isActive && isConfigured ? "success" : "neutral"}
          size="sm"
          dot={isActive && isConfigured}
        >
          {isActive && isConfigured ? "Ativo" : "Não configurado"}
        </Badge>
      </div>

      {/* Fields */}
      <div className="space-y-3">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="text-xs font-medium text-content-secondary block mb-1">
              {f.label}
            </label>
            <div className="relative">
              <input
                type={f.secret && !revealed.has(f.key) ? "password" : "text"}
                placeholder={f.placeholder ?? ""}
                value={creds[f.key] ?? ""}
                onChange={(e) => setCreds((prev) => ({ ...prev, [f.key]: e.target.value }))}
                className="w-full h-9 bg-surface-interactive border border-border-default rounded-lg text-xs text-content-primary placeholder:text-content-muted px-3 pr-8 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
              />
              {f.secret && (
                <button
                  type="button"
                  onClick={() => toggleReveal(f.key)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary transition-colors"
                >
                  {revealed.has(f.key) ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              )}
            </div>
            {f.hint && (
              <p className="text-[11px] text-content-muted mt-0.5">{f.hint}</p>
            )}
          </div>
        ))}
      </div>

      {/* Active toggle */}
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-4 h-4 rounded border-border-default accent-primary"
        />
        <span className="text-xs text-content-secondary">Ativar integração</span>
      </label>

      {/* Toast */}
      {toast && (
        <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${
          toast.ok
            ? "bg-success/10 border-success/20 text-success"
            : "bg-danger/10  border-danger/20  text-danger"
        }`}>
          {toast.ok
            ? <CheckCircle2 size={13} />
            : <AlertCircle  size={13} />}
          {toast.msg}
        </div>
      )}

      {/* Save button */}
      <button
        type="button"
        onClick={handleSave}
        disabled={isPending}
        className="flex items-center justify-center gap-2 w-full py-2 rounded-lg bg-gradient-primary text-white text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
      >
        {isPending
          ? <><Loader2 size={13} className="animate-spin" /> Salvando…</>
          : <><Save    size={13} /> Salvar</>}
      </button>
    </Card>
  );
}
