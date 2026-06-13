"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { validateResetToken, resetPassword } from "@/actions/auth/reset-password.actions";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

function RedefinirSenhaForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token  = params.get("token") ?? "";

  const [validating, setValidating] = useState(true);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [password, setPassword]     = useState("");
  const [confirm, setConfirm]       = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [success, setSuccess]       = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError("Link inválido. Solicite um novo.");
      setValidating(false);
      return;
    }
    validateResetToken(token).then((result) => {
      if (!result.valid) setTokenError(result.error);
      setValidating(false);
    });
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("As senhas não coincidem.");
      return;
    }
    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    setError(null);

    const result = await resetPassword(token, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/login"), 3000);
  }

  return (
    <div className="min-h-screen bg-surface-base flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Image src={LOGO_URL} alt="Master Room Members" width={180} height={48} className="object-contain" unoptimized />
        </div>

        {validating ? (
          <p className="text-center text-sm text-content-muted">A verificar link...</p>
        ) : tokenError ? (
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center">
                <AlertCircle size={32} className="text-danger" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-content-primary">Link inválido</h2>
              <p className="text-sm text-content-secondary">{tokenError}</p>
            </div>
            <Link
              href="/esqueceu-senha"
              className="inline-block text-sm text-primary hover:underline"
            >
              Solicitar novo link
            </Link>
          </div>
        ) : success ? (
          <div className="space-y-6 text-center">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 size={32} className="text-success" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-content-primary">Senha redefinida!</h2>
              <p className="text-sm text-content-secondary">
                A sua senha foi alterada com sucesso. A redirecionar para o login...
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-1 text-center">
              <h2 className="text-2xl font-bold text-content-primary">Nova senha</h2>
              <p className="text-sm text-content-secondary">
                Escolha uma nova senha para a sua conta.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nova senha"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock size={14} />}
              />
              <Input
                label="Confirmar senha"
                type="password"
                placeholder="••••••••"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                leftIcon={<Lock size={14} />}
              />

              {error && (
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-danger/10 border border-danger/20">
                  <AlertCircle size={14} className="text-danger shrink-0 mt-0.5" />
                  <p className="text-xs text-danger">{error}</p>
                </div>
              )}

              <Button type="submit" fullWidth size="md" loading={loading}>
                {loading ? "A guardar..." : "Redefinir senha"}
              </Button>
            </form>
          </>
        )}

        <div className="text-center">
          <Link
            href="/login"
            className="text-xs text-content-muted hover:text-content-primary transition-colors"
          >
            Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RedefinirSenhaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-surface-base flex items-center justify-center"><p className="text-content-muted text-sm">A carregar...</p></div>}>
      <RedefinirSenhaForm />
    </Suspense>
  );
}
