"use client";

import { useState, useEffect } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Mail, Lock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { Idioma } from "@/lib/i18n/translations";
import { translations } from "@/lib/i18n/translations";

const LOGO_URL =
  "https://pub-93cba957ea2c4cab86a6752e91e0e038.r2.dev/LOGO%20MASTER%20ROOM%20MEMBERS%20deitado.png";

// Países de língua espanhola
const ES_COUNTRIES = [
  "AR","BO","CL","CO","CR","CU","DO","EC","SV","GQ",
  "GT","HN","MX","NI","PA","PY","PE","ES","UY","VE",
];

async function detectIdioma(): Promise<Idioma> {
  try {
    const res  = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3000) });
    const data = await res.json() as { country_code?: string };
    return ES_COUNTRIES.includes(data.country_code ?? "") ? "ES" : "PT";
  } catch {
    return "PT";
  }
}

export default function LoginPage() {
  const router  = useRouter();
  const params  = useSearchParams();
  const urlErr  = params.get("error");

  const [idioma, setIdioma]   = useState<Idioma>("PT");
  const [email, setEmail]     = useState("");
  const [password, setPass]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(
    urlErr === "unauthorized" ? "Acesso não autorizado." : null
  );

  const tx = translations[idioma];

  // Detecta idioma pelo IP ao carregar
  useEffect(() => {
    detectIdioma().then(setIdioma);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError(idioma === "ES"
        ? "Correo o contraseña inválidos. Verifica tus credenciales."
        : "Email ou senha inválidos. Verifique suas credenciais."
      );
      return;
    }

    const session = await getSession();
    router.push(session?.user?.role === "ADMIN" ? "/admin/dashboard" : "/student/dashboard");
  }

  return (
    <div className="min-h-screen bg-surface-base flex">
      {/* Decorative left panel — visible lg+ */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-surface-raised">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-secondary/20 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Image
            src={LOGO_URL}
            alt="Master Room Members"
            width={200}
            height={56}
            className="object-contain"
            unoptimized
            priority
          />

          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold text-content-primary leading-tight">
                {idioma === "ES" ? (
                  <>Tu camino de<br /><span className="bg-gradient-primary bg-clip-text text-transparent">aprendizaje.</span></>
                ) : (
                  <>Sua jornada<br /><span className="bg-gradient-primary bg-clip-text text-transparent">começa aqui.</span></>
                )}
              </h1>
              <p className="text-content-secondary text-lg leading-relaxed">
                {idioma === "ES"
                  ? "Accede a tus cursos, sigue tu progreso y evoluciona a tu propio ritmo."
                  : "Acesse seus cursos, acompanhe seu progresso e evolua no seu próprio ritmo."
                }
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(idioma === "ES"
                ? ["Cursos en video", "Acceso de por vida", "Soporte premium", "Certificados"]
                : ["Cursos em vídeo", "Acesso vitalício", "Suporte premium", "Certificados"]
              ).map((feat) => (
                <span
                  key={feat}
                  className="px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm text-tertiary font-medium"
                >
                  {feat}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs text-content-muted">
            © {new Date().getFullYear()} Master Room Members
          </p>
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8">
          <Image
            src={LOGO_URL}
            alt="Master Room Members"
            width={180}
            height={48}
            className="object-contain"
            unoptimized
          />
        </div>

        <div className="w-full max-w-sm space-y-8">

          {/* Seletor de idioma com bandeiras */}
          <div className="flex justify-center gap-2">
            {(["PT", "ES"] as Idioma[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setIdioma(lang)}
                title={lang === "PT" ? "Português" : "Español"}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                  idioma === lang
                    ? "border-primary bg-primary/10 text-primary shadow-sm"
                    : "border-border-default bg-surface-interactive text-content-muted hover:border-primary/40"
                }`}
              >
                <span className="text-base">{lang === "PT" ? "🇧🇷" : "🇪🇸"}</span>
                {lang === "PT" ? "Português" : "Español"}
              </button>
            ))}
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-content-primary">
              {idioma === "ES" ? "Iniciar sesión" : "Entrar na plataforma"}
            </h2>
            <p className="text-sm text-content-secondary">
              {idioma === "ES"
                ? "Bienvenido de nuevo. Accede a tu cuenta."
                : "Bem-vindo de volta. Acesse sua conta abaixo."
              }
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={tx.emailLabel}
              type="email"
              placeholder={idioma === "ES" ? "tu@correo.com" : "seu@email.com"}
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail size={14} />}
            />

            <Input
              label={tx.senhaLabel}
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPass(e.target.value)}
              leftIcon={<Lock size={14} />}
            />

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-danger/10 border border-danger/20">
                <AlertCircle size={14} className="text-danger shrink-0" />
                <p className="text-xs text-danger">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              fullWidth
              size="md"
              loading={loading}
              className="mt-2"
            >
              {loading
                ? (idioma === "ES" ? "Entrando..." : "Entrando...")
                : tx.entrar
              }
            </Button>
          </form>

          {/* Footer */}
          <div className="space-y-2 text-center">
            <Link
              href="/esqueceu-senha"
              className="block text-xs text-primary hover:underline transition-colors"
            >
              {tx.esqueceuSenha}
            </Link>
            <p className="text-xs text-content-muted">
              {idioma === "ES"
                ? "¿Problemas de acceso? Contacta al soporte."
                : "Problemas de acesso? Fale com o suporte."
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
