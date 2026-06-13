"use client";

import { useState, useTransition, useRef } from "react";
import { Camera, CheckCircle2, Loader2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { updatePerfil, updateSenha, type PerfilInput } from "@/actions/student/perfil.actions";
import { translations, type Idioma } from "@/lib/i18n/translations";

interface ProfileFormProps {
  student: {
    email:     string;
    avatarUrl: string | null;
    profile: {
      firstName: string;
      lastName:  string;
      whatsapp:  string;
      instagram: string;
      facebook:  string;
      bio:       string;
    };
  };
  idioma?: Idioma;
}

/** Resize and compress an image File to a JPEG base64 data URL (max 400×400px, 80% quality) */
async function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Erro ao ler o arquivo."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Arquivo inválido."));
      img.onload = () => {
        const MAX = 400;
        let { width, height } = img;
        if (width > height) {
          if (width > MAX) { height = Math.round(height * MAX / width); width = MAX; }
        } else {
          if (height > MAX) { width = Math.round(width * MAX / height); height = MAX; }
        }
        const canvas = document.createElement("canvas");
        canvas.width  = width;
        canvas.height = height;
        canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = e.target!.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileForm({ student, idioma = "PT" }: ProfileFormProps) {
  const tx = translations[idioma];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<PerfilInput & { email?: string }>({
    firstName: student.profile.firstName,
    lastName:  student.profile.lastName,
    whatsapp:  student.profile.whatsapp,
    instagram: student.profile.instagram,
    facebook:  student.profile.facebook,
    bio:       student.profile.bio,
    avatarUrl: student.avatarUrl ?? "",
  });

  const [senhaForm, setSenhaForm] = useState({
    currentPassword: "",
    newPassword:     "",
    confirm:         "",
  });

  const [isPending, startTransition]  = useTransition();
  const [isSenhaPending, startSenha]  = useTransition();
  const [message, setMessage]         = useState<{ text: string; ok: boolean } | null>(null);
  const [senhaMsg, setSenhaMsg]       = useState<{ text: string; ok: boolean } | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith("image/")) {
      setMessage({ text: "Selecione uma imagem (JPG, PNG, etc).", ok: false });
      return;
    }

    // Validate size (max 10 MB before compression)
    if (file.size > 10 * 1024 * 1024) {
      setMessage({ text: "A imagem deve ter no máximo 10 MB.", ok: false });
      return;
    }

    setIsCompressing(true);
    setMessage(null);
    try {
      const compressed = await compressImage(file);
      set("avatarUrl", compressed);
    } catch {
      setMessage({ text: "Não foi possível processar a imagem. Tente outra.", ok: false });
    } finally {
      setIsCompressing(false);
      // Reset file input so same file can be re-selected
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const result = await updatePerfil(form);
      setMessage({ text: result.success ? (result.message ?? "Salvo!") : result.error, ok: result.success });
    });
  }

  function handleSenha(e: React.FormEvent) {
    e.preventDefault();
    setSenhaMsg(null);
    if (senhaForm.newPassword !== senhaForm.confirm) {
      setSenhaMsg({ text: "As senhas não coincidem.", ok: false });
      return;
    }
    startSenha(async () => {
      const result = await updateSenha({
        currentPassword: senhaForm.currentPassword,
        newPassword:     senhaForm.newPassword,
      });
      setSenhaMsg({ text: result.success ? (result.message ?? "Senha alterada!") : result.error, ok: result.success });
      if (result.success) setSenhaForm({ currentPassword: "", newPassword: "", confirm: "" });
    });
  }

  const fullName    = `${form.firstName} ${form.lastName}`.trim();
  const previewSrc  = form.avatarUrl || student.avatarUrl || undefined;

  return (
    <div className="space-y-8">
      {/* Avatar upload */}
      <div className="flex flex-col items-center gap-4">

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Avatar circle — click to open file picker */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isCompressing}
          className="relative group focus:outline-none"
          title="Clique para trocar a foto"
        >
          {/* Avatar preview */}
          {previewSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewSrc}
              alt={fullName || "avatar"}
              className="w-24 h-24 rounded-full object-cover ring-4 ring-primary/20"
            />
          ) : (
            <Avatar
              src={null}
              name={fullName || student.email}
              size="xl"
              className="ring-4 ring-primary/20"
            />
          )}

          {/* Overlay */}
          <span
            className={`absolute inset-0 flex flex-col items-center justify-center rounded-full
              bg-black/60 transition-opacity
              ${isCompressing ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
          >
            {isCompressing
              ? <Loader2 size={22} className="text-white animate-spin" />
              : (
                <>
                  <Camera size={20} className="text-white" />
                  <span className="text-[10px] text-white mt-1 font-medium">Trocar foto</span>
                </>
              )
            }
          </span>
        </button>

        {/* Helper text */}
        <p className="text-xs text-content-muted text-center leading-snug">
          Clique na foto para fazer upload da sua imagem.<br />
          <span className="text-content-muted/70">JPG, PNG ou WEBP · máx. 10 MB</span>
        </p>

        <div className="text-center">
          <p className="text-lg font-bold text-content-primary">{fullName || "—"}</p>
          <p className="text-sm text-content-muted">{student.email}</p>
        </div>
      </div>

      {/* Profile form */}
      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={`${tx.nome} *`}
            placeholder={idioma === "ES" ? "Juan" : "João"}
            value={form.firstName}
            onChange={(e) => set("firstName", e.target.value)}
          />
          <Input
            label={`${tx.sobrenome} *`}
            placeholder={idioma === "ES" ? "García" : "Silva"}
            value={form.lastName}
            onChange={(e) => set("lastName", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label={tx.whatsapp}
            placeholder="+55 11 99999-9999"
            value={form.whatsapp ?? ""}
            onChange={(e) => set("whatsapp", e.target.value)}
          />
          <Input
            label={tx.instagram}
            placeholder="@usuario"
            value={form.instagram ?? ""}
            onChange={(e) => set("instagram", e.target.value)}
          />
          <Input
            label={tx.facebook}
            placeholder="facebook.com/..."
            value={form.facebook ?? ""}
            onChange={(e) => set("facebook", e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs font-medium text-content-secondary block mb-1.5">{tx.bio}</label>
          <textarea
            rows={3}
            maxLength={300}
            placeholder={idioma === "ES" ? "Cuéntanos un poco sobre ti..." : "Conte um pouco sobre você..."}
            value={form.bio ?? ""}
            onChange={(e) => set("bio", e.target.value)}
            className="w-full rounded-lg bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted px-3 py-2.5 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all resize-none"
          />
          <p className="text-[10px] text-content-muted mt-1">{(form.bio ?? "").length}/300</p>
        </div>

        {message && (
          <div
            className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2 border ${
              message.ok
                ? "text-success bg-success/10 border-success/20"
                : "text-danger bg-danger/10 border-danger/20"
            }`}
          >
            {message.ok && <CheckCircle2 size={14} />}
            {message.text}
          </div>
        )}

        <Button type="submit" loading={isPending} size="md">
          {idioma === "ES" ? "Guardar Cambios" : "Salvar Alterações"}
        </Button>
      </form>

      {/* Divider */}
      <div className="border-t border-border-subtle pt-8">
        <h3 className="text-heading-sm mb-5">{tx.alterarSenha}</h3>

        <form onSubmit={handleSenha} className="space-y-4 max-w-sm">
          <Input
            label={tx.senhaAtual}
            type="password"
            placeholder="••••••••"
            value={senhaForm.currentPassword}
            onChange={(e) => setSenhaForm((p) => ({ ...p, currentPassword: e.target.value }))}
          />
          <Input
            label={tx.novaSenha}
            type="password"
            placeholder="••••••••"
            value={senhaForm.newPassword}
            onChange={(e) => setSenhaForm((p) => ({ ...p, newPassword: e.target.value }))}
          />
          <Input
            label={tx.confirmarSenha}
            type="password"
            placeholder="••••••••"
            value={senhaForm.confirm}
            onChange={(e) => setSenhaForm((p) => ({ ...p, confirm: e.target.value }))}
          />

          {senhaMsg && (
            <div
              className={`flex items-center gap-2 text-xs rounded-lg px-3 py-2 border ${
                senhaMsg.ok
                  ? "text-success bg-success/10 border-success/20"
                  : "text-danger bg-danger/10 border-danger/20"
              }`}
            >
              {senhaMsg.ok && <CheckCircle2 size={14} />}
              {senhaMsg.text}
            </div>
          )}

          <Button type="submit" variant="outlined" loading={isSenhaPending} size="md">
            {tx.alterarSenha}
          </Button>
        </form>
      </div>
    </div>
  );
}
