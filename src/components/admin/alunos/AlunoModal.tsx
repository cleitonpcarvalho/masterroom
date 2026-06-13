"use client";

import { useEffect, useState, useTransition } from "react";
import { FormModal } from "@/components/admin/shared/FormModal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BookOpen, Smartphone } from "lucide-react";
import { createAluno, updateAluno, getCourseAccessForStudent, getAllCursosForAccess, grantCourseAccess, revokeCourseAccess, getAppAccessForStudent, getAllAppsForAccess, grantAppAccess, revokeAppAccess } from "@/actions/admin/aluno.actions";

type AlunoData = {
  id: string; email: string; isActive: boolean;
  profile?: {
    firstName: string; lastName: string;
    whatsapp?: string | null; instagram?: string | null; facebook?: string | null;
  } | null;
};

interface AlunoForm {
  email:     string;
  password:  string;
  firstName: string;
  lastName:  string;
  whatsapp:  string;
  instagram: string;
  facebook:  string;
  isActive:  boolean;
}

interface AlunoModalProps {
  open:    boolean;
  onClose: (result?: { success: boolean; message?: string }) => void;
  aluno?:  AlunoData | null;
}

function emptyForm(aluno?: AlunoData | null): AlunoForm {
  return {
    email:     aluno?.email              ?? "",
    password:  "",
    firstName: aluno?.profile?.firstName ?? "",
    lastName:  aluno?.profile?.lastName  ?? "",
    whatsapp:  aluno?.profile?.whatsapp  ?? "",
    instagram: aluno?.profile?.instagram ?? "",
    facebook:  aluno?.profile?.facebook  ?? "",
    isActive:  aluno?.isActive           ?? true,
  };
}

type CourseAccess    = { id: string; course: { id: string; title: string; level: number; field: { name: string } } };
type AvailableCourse = { id: string; title: string; level: number; field: { name: string } };
type AppAccess       = { id: string; app: { id: string; name: string } };
type AvailableApp    = { id: string; name: string };

export function AlunoModal({ open, onClose, aluno }: AlunoModalProps) {
  const isEdit = !!aluno;
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [form, setForm] = useState<AlunoForm>(emptyForm(aluno));

  // Cursos
  const [courseAccess, setCourseAccess]   = useState<CourseAccess[]>([]);
  const [allCursos, setAllCursos]         = useState<AvailableCourse[]>([]);
  const [selectedCourse, setSelected]     = useState("");
  const [courseMsg, setCourseMsg]         = useState<string | null>(null);
  const [coursesPending, startCourses]    = useTransition();

  // Apps
  const [appAccess, setAppAccess]         = useState<AppAccess[]>([]);
  const [allApps, setAllApps]             = useState<AvailableApp[]>([]);
  const [selectedApp, setSelectedApp]     = useState("");
  const [appMsg, setAppMsg]               = useState<string | null>(null);
  const [appsPending, startApps]          = useTransition();

  useEffect(() => {
    setForm(emptyForm(aluno));
    setServerError(null);
    setCourseMsg(null);
    setSelected("");
    setAppMsg(null);
    setSelectedApp("");
    if (open && aluno?.id) {
      getCourseAccessForStudent(aluno.id).then(setCourseAccess);
      getAllCursosForAccess().then(setAllCursos);
      getAppAccessForStudent(aluno.id).then(setAppAccess);
      getAllAppsForAccess().then(setAllApps);
    }
  }, [aluno, open]);

  function set<K extends keyof AlunoForm>(key: K, value: AlunoForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleGrantCourse() {
    if (!selectedCourse || !aluno?.id) return;
    startCourses(async () => {
      const r = await grantCourseAccess(aluno.id, selectedCourse);
      if (r.success) {
        const updated = await getCourseAccessForStudent(aluno.id);
        setCourseAccess(updated);
        setSelected("");
        setCourseMsg("Curso adicionado.");
      } else {
        setCourseMsg(r.error);
      }
    });
  }

  function handleRevokeCourse(courseId: string) {
    if (!aluno?.id) return;
    startCourses(async () => {
      const r = await revokeCourseAccess(aluno.id, courseId);
      if (r.success) {
        const updated = await getCourseAccessForStudent(aluno.id);
        setCourseAccess(updated);
        setCourseMsg("Curso removido.");
      } else {
        setCourseMsg(r.error);
      }
    });
  }

  function handleGrantApp() {
    if (!selectedApp || !aluno?.id) return;
    startApps(async () => {
      const r = await grantAppAccess(aluno.id, selectedApp);
      if (r.success) {
        const updated = await getAppAccessForStudent(aluno.id);
        setAppAccess(updated);
        setSelectedApp("");
        setAppMsg("App adicionado.");
      } else {
        setAppMsg(r.error);
      }
    });
  }

  function handleRevokeApp(appId: string) {
    if (!aluno?.id) return;
    startApps(async () => {
      const r = await revokeAppAccess(aluno.id, appId);
      if (r.success) {
        const updated = await getAppAccessForStudent(aluno.id);
        setAppAccess(updated);
        setAppMsg("App removido.");
      } else {
        setAppMsg(r.error);
      }
    });
  }

  const grantedIds  = new Set(courseAccess.map((c) => c.course.id));
  const available   = allCursos.filter((c) => !grantedIds.has(c.id));
  const grantedAppIds   = new Set(appAccess.map((a) => a.app.id));
  const availableApps   = allApps.filter((a) => !grantedAppIds.has(a.id));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.email.includes("@"))                     { setServerError("Email inválido.");                                    return; }
    if (!isEdit && (!form.password || form.password.length < 6))      { setServerError("Senha deve ter pelo menos 6 caracteres.");            return; }
    if (isEdit && form.password && form.password.length < 6)          { setServerError("Nova senha deve ter pelo menos 6 caracteres.");       return; }
    if (!form.firstName)                                               { setServerError("Nome obrigatório.");                                  return; }
    if (!form.lastName)                                                { setServerError("Sobrenome obrigatório.");                             return; }
    setServerError(null);

    startTransition(async () => {
      if (isEdit) {
        const result = await updateAluno(aluno!.id, {
          email:     form.email,
          firstName: form.firstName,
          lastName:  form.lastName,
          whatsapp:  form.whatsapp  || null,
          instagram: form.instagram || null,
          facebook:  form.facebook  || null,
          isActive:  form.isActive,
          ...(form.password ? { password: form.password } : {}),
        });
        if (!result.success) setServerError(result.error);
        else onClose({ success: true, message: result.message });
      } else {
        const result = await createAluno({
          email:     form.email,
          password:  form.password,
          firstName: form.firstName,
          lastName:  form.lastName,
          whatsapp:  form.whatsapp  || null,
          instagram: form.instagram || null,
          facebook:  form.facebook  || null,
          isActive:  form.isActive,
        });
        if (!result.success) setServerError(result.error);
        else onClose({ success: true, message: result.message });
      }
    });
  }

  return (
    <FormModal open={open} onClose={() => onClose()} title={isEdit ? "Editar Aluno" : "Novo Aluno"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nome *"
            placeholder="João"
            value={form.firstName}
            onChange={(e) => set("firstName", e.target.value)}
          />
          <Input
            label="Sobrenome *"
            placeholder="Silva"
            value={form.lastName}
            onChange={(e) => set("lastName", e.target.value)}
          />
        </div>

        <Input
          label="Email *"
          type="email"
          placeholder="joao@email.com"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
        />

        <Input
          label={isEdit ? "Nova Senha (deixe em branco para manter)" : "Senha *"}
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={(e) => set("password", e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="WhatsApp"
            placeholder="+55..."
            value={form.whatsapp}
            onChange={(e) => set("whatsapp", e.target.value)}
          />
          <Input
            label="Instagram"
            placeholder="@usuario"
            value={form.instagram}
            onChange={(e) => set("instagram", e.target.value)}
          />
          <Input
            label="Facebook"
            placeholder="facebook.com/..."
            value={form.facebook}
            onChange={(e) => set("facebook", e.target.value)}
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded border-border-default accent-primary"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
          />
          <span className="text-sm text-content-secondary">Aluno ativo</span>
        </label>

        {serverError && (
          <p className="text-xs text-danger bg-danger/10 border border-danger/20 rounded-lg px-3 py-2">
            {serverError}
          </p>
        )}

        {/* Cursos — só no modo edição */}
        {isEdit && (
          <div className="border-t border-border-subtle pt-4 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen size={14} className="text-primary" />
              <p className="text-xs font-semibold text-content-primary">Cursos com Acesso ({courseAccess.length})</p>
            </div>

            {courseMsg && (
              <p className="text-xs text-success bg-success/10 border border-success/20 rounded-lg px-3 py-1.5">
                {courseMsg}
              </p>
            )}

            {/* Lista de cursos actuais */}
            {courseAccess.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {courseAccess.map((ca) => (
                  <div key={ca.id} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-surface-raised border border-border-subtle text-xs">
                    <span className="text-content-primary truncate">
                      <span className="text-content-muted">{ca.course.field.name} · </span>
                      {ca.course.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRevokeCourse(ca.course.id)}
                      disabled={coursesPending}
                      className="ml-2 text-content-muted hover:text-danger transition-colors shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Adicionar curso */}
            {available.length > 0 && (
              <div className="flex gap-2">
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelected(e.target.value)}
                  className="flex-1 rounded-lg bg-surface-interactive border border-border-default text-xs text-content-primary px-2.5 py-2 focus:outline-none focus:border-primary"
                >
                  <option value="">+ Adicionar curso...</option>
                  {available.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.field.name} · {c.title} (Nível {c.level})
                    </option>
                  ))}
                </select>
                <Button size="sm" type="button" onClick={handleGrantCourse} loading={coursesPending} disabled={!selectedCourse}>
                  Adicionar
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Apps — só no modo edição */}
        {isEdit && (
          <div className="border-t border-border-subtle pt-4 space-y-3">
            <div className="flex items-center gap-2">
              <Smartphone size={14} className="text-primary" />
              <p className="text-xs font-semibold text-content-primary">Apps com Acesso ({appAccess.length})</p>
            </div>

            {appMsg && (
              <p className="text-xs text-success bg-success/10 border border-success/20 rounded-lg px-3 py-1.5">
                {appMsg}
              </p>
            )}

            {appAccess.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {appAccess.map((aa) => (
                  <div key={aa.id} className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-surface-raised border border-border-subtle text-xs">
                    <span className="text-content-primary truncate">{aa.app.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRevokeApp(aa.app.id)}
                      disabled={appsPending}
                      className="ml-2 text-content-muted hover:text-danger transition-colors shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {availableApps.length > 0 && (
              <div className="flex gap-2">
                <select
                  value={selectedApp}
                  onChange={(e) => setSelectedApp(e.target.value)}
                  className="flex-1 rounded-lg bg-surface-interactive border border-border-default text-xs text-content-primary px-2.5 py-2 focus:outline-none focus:border-primary"
                >
                  <option value="">+ Adicionar app...</option>
                  {availableApps.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
                <Button size="sm" type="button" onClick={handleGrantApp} loading={appsPending} disabled={!selectedApp}>
                  Adicionar
                </Button>
              </div>
            )}

            {availableApps.length === 0 && appAccess.length === allApps.length && allApps.length > 0 && (
              <p className="text-xs text-content-muted">Aluno já tem acesso a todos os apps.</p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={() => onClose()}>Cancelar</Button>
          <Button size="sm" loading={isPending}>
            {isEdit ? "Salvar" : "Criar Aluno"}
          </Button>
        </div>
      </form>
    </FormModal>
  );
}
