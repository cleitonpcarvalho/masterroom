"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { requestPasswordReset } from "@/actions/auth/reset-password.actions";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

export default function EsqueceuSenhaPage() {
  const [email, setEmail]     = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await requestPasswordReset(email);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    // Em desenvolvimento, mostra o link directo para testar
    if ("token" in result && result.token) {
      setDevToken(result.token);
    }
  }

  return (
    <div className="min-h-screen bg-surface-base flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Image src={LOGO_URL} alt="Master Room Members" width={180} height={48} className="object-contain" unoptimized />
        </div>

        {!success ? (
          <>
            <div className="space-y-1 text-center">
              <h2 className="text-2xl font-bold text-content-primary">Recuperar senha</h2>
              <p className="text-sm text-content-secondary">
                Digite o seu e-mail e enviaremos um link para redefinir a sua senha.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="E-mail"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail size={14} />}
              />

              {error && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-danger/10 border border-danger/20">
                  <AlertCircle size={14} className="text-danger shrink-0 mt-0.5" />
                  <p className="text-xs text-danger">{error}</p>
                </div>
              )}

              <Button type="submit" fullWidth size="md" loading={loading}>
                {loading ? "A verificar..." : "Enviar link de recuperação"}
              </Button>
            </form>
          </>
        ) : (
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 size={32} className="text-success" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-content-primary">Verifique o seu e-mail</h2>
              <p className="text-sm text-content-secondary">
                Se o endereço <span className="text-content-primary font-medium">{email}</span> estiver
                cadastrado, receberá um link em breve.
              </p>
              <p className="text-xs text-content-muted">
                Não recebeu? Verifique a pasta de spam ou tente novamente.
              </p>
            </div>

            {/* Link de teste — só aparece em desenvolvimento */}
            {devToken && (
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-left space-y-1">
                <p className="text-xs font-semibold text-primary">Modo de desenvolvimento</p>
                <p className="text-xs text-content-muted">
                  O Resend ainda não está configurado. Use este link para testar:
                </p>
                <Link
                  href={`/redefinir-senha?token=${devToken}`}
                  className="text-xs text-primary underline break-all"
                >
                  /redefinir-senha?token={devToken.slice(0, 20)}...
                </Link>
              </div>
            )}

            <button
              onClick={() => { setSuccess(false); setEmail(""); setDevToken(null); }}
              className="text-xs text-content-muted hover:text-content-primary transition-colors"
            >
              Tentar com outro e-mail
            </button>
          </div>
        )}

        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-content-muted hover:text-content-primary transition-colors"
          >
            <ArrowLeft size={12} /> Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}
