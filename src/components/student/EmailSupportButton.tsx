"use client";

import { useState } from "react";
import { Mail, Copy, Check } from "lucide-react";

interface EmailSupportButtonProps {
  email:        string;
  platformName: string;
}

export function EmailSupportButton({ email, platformName }: EmailSupportButtonProps) {
  const [copied, setCopied] = useState(false);

  const subject  = `[Suporte] ${platformName}`;
  const body     = "Olá, preciso de ajuda com:\n\n";
  const mailtoHref = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function handleCopy(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: selecionar o texto
    }
  }

  return (
    <div className="rounded-xl bg-surface-raised border border-border-subtle overflow-hidden">
      {/* Link principal — <a> puro, sem JS, para o browser tratar o mailto: nativamente */}
      <a
        href={mailtoHref}
        rel="noopener noreferrer"
        className="flex items-start gap-4 p-4 hover:bg-surface-elevated transition-colors group"
      >
        <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0 mt-0.5">
          <Mail size={18} className="text-secondary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-content-primary group-hover:text-secondary transition-colors">
            Email
          </p>
          <p className="text-xs text-content-muted mt-0.5">
            Resposta em até 24 horas.
          </p>
          <p className="text-xs text-secondary mt-2 font-medium truncate">
            {email}
          </p>
        </div>
      </a>

      {/* Linha separadora + botão copiar */}
      <div className="border-t border-border-subtle px-4 py-2.5 flex items-center justify-between gap-3 bg-surface-elevated/50">
        <p className="text-[11px] text-content-muted">
          Não abriu o app de e-mail? Copie o endereço:
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md transition-all ${
            copied
              ? "bg-success/15 text-success"
              : "bg-surface-overlay text-content-secondary hover:bg-primary/10 hover:text-primary"
          }`}
        >
          {copied ? (
            <><Check size={11} /> Copiado!</>
          ) : (
            <><Copy size={11} /> Copiar</>
          )}
        </button>
      </div>
    </div>
  );
}
