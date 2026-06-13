import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { MessageCircle, Book, ChevronRight } from "lucide-react";
import { getPublicPlatformConfig } from "@/actions/admin/configuracao.actions";
import { EmailSupportButton } from "@/components/student/EmailSupportButton";
import { getIdiomaFromSession } from "@/lib/i18n/get-idioma-server";

export const metadata = { title: "Suporte" };
export const dynamic  = "force-dynamic";

const FAQS = {
  PT: [
    { q: "Como faço para acessar um curso bloqueado?",     a: "Cursos bloqueados requerem um nível mais alto de acesso. Clique em 'Acessar agora' no card do curso ou entre em contato com o suporte." },
    { q: "Meu progresso é salvo automaticamente?",         a: "Sim! Ao clicar em 'Marcar como concluída' em cada aula, seu progresso é salvo imediatamente e sincronizado em todos os dispositivos." },
    { q: "Como baixar os materiais das aulas?",            a: "Na página de cada aula, role para baixo até a seção 'Materiais'. Clique no botão 'Baixar' ao lado de cada arquivo." },
    { q: "Posso assistir em dispositivos móveis?",         a: "Sim! A plataforma é totalmente responsiva e funciona em celulares, tablets e computadores." },
    { q: "Como alterar minha senha?",                      a: "Acesse Meu Perfil > Alterar Senha. Informe sua senha atual e escolha uma nova com pelo menos 6 caracteres." },
  ],
  ES: [
    { q: "¿Cómo accedo a un curso bloqueado?",             a: "Los cursos bloqueados requieren un nivel de acceso más alto. Haz clic en 'Acceder ahora' en la tarjeta del curso o contacta con el soporte." },
    { q: "¿Mi progreso se guarda automáticamente?",        a: "¡Sí! Al hacer clic en 'Marcar como completada' en cada clase, tu progreso se guarda inmediatamente y se sincroniza en todos tus dispositivos." },
    { q: "¿Cómo descargar los materiales de las clases?",  a: "En la página de cada clase, desplázate hacia abajo hasta la sección 'Materiales'. Haz clic en el botón 'Descargar' junto a cada archivo." },
    { q: "¿Puedo ver las clases en dispositivos móviles?", a: "¡Sí! La plataforma es totalmente responsiva y funciona en móviles, tablets y computadoras." },
    { q: "¿Cómo cambiar mi contraseña?",                   a: "Accede a Mi Perfil > Cambiar Contraseña. Ingresa tu contraseña actual y elige una nueva con al menos 6 caracteres." },
  ],
};

export default async function SuportePage() {
  const [platformConfig, idioma] = await Promise.all([
    getPublicPlatformConfig(),
    getIdiomaFromSession(),
  ]);

  const supportEmail = platformConfig["supportEmail"] || "suporte@masterroom.com.br";
  const platformName = platformConfig["platformName"] || "Master Room Members";
  const faqs         = FAQS[idioma];

  const isES = idioma === "ES";

  return (
    <div className="space-y-8 max-w-2xl">
      <PageHeader
        title={isES ? "Soporte" : "Suporte"}
        description={isES ? "¿Cómo podemos ayudarte hoy?" : "Como podemos ajudar você hoje?"}
      />

      {/* Contact cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card padding="md" hoverable className="group">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <MessageCircle size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-content-primary group-hover:text-primary transition-colors">
                {isES ? "Chat en Vivo" : "Chat ao Vivo"}
              </p>
              <p className="text-xs text-content-muted mt-0.5">
                {isES ? "Lun–Vie, 9h–18h. Respuesta inmediata." : "Seg–Sex, 9h–18h. Resposta imediata."}
              </p>
              <p className="text-xs text-primary mt-2 flex items-center gap-1">
                {isES ? "Iniciar chat" : "Iniciar chat"} <ChevronRight size={11} />
              </p>
            </div>
          </div>
        </Card>

        <EmailSupportButton email={supportEmail} platformName={platformName} />
      </div>

      {/* FAQ */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Book size={16} className="text-content-muted" />
          <h2 className="text-heading-sm">
            {isES ? "Preguntas Frecuentes" : "Perguntas Frequentes"}
          </h2>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-raised overflow-hidden divide-y divide-border-subtle">
          {faqs.map((faq, i) => (
            <div key={i} className="p-5 space-y-2">
              <p className="text-sm font-semibold text-content-primary">{faq.q}</p>
              <p className="text-sm text-content-secondary leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
