/**
 * AppPhoneCard — card no formato telemóvel para exibir um App.
 * Usado tanto na área do aluno (Meus Aplicativos) como no Admin (lista de apps).
 */
import { Smartphone } from "lucide-react";

interface Props {
  name:        string;
  description?: string | null;
  imageUrl?:   string | null;
  /** Label pequeno que aparece ao hover (ex: "Abrir →", "Editar →") */
  actionLabel?: string;
  /** Mostrar badge de estado (Ativo / Inativo) */
  isActive?:   boolean;
  showBadge?:  boolean;
}

export function AppPhoneCard({
  name,
  description,
  imageUrl,
  actionLabel,
  isActive,
  showBadge = false,
}: Props) {
  return (
    <div className="relative w-full transition-transform duration-200 group-hover:-translate-y-1">
      {/* Phone shell */}
      <div
        className="relative rounded-[2rem] border-[3px] border-border-strong bg-surface-base shadow-lg group-hover:shadow-glow-sm group-hover:border-primary/50 transition-all duration-200 overflow-hidden"
        style={{ aspectRatio: "9/19" }}
      >
        {/* Side buttons — decorative */}
        <div className="absolute -right-[5px] top-16 w-[4px] h-7 rounded-full bg-border-strong" />
        <div className="absolute -left-[5px] top-12 w-[4px] h-5 rounded-full bg-border-strong" />
        <div className="absolute -left-[5px] top-20 w-[4px] h-8 rounded-full bg-border-strong" />

        {/* Screen */}
        <div className="absolute inset-[3px] rounded-[1.6rem] overflow-hidden bg-surface-elevated flex flex-col">
          {/* Status bar */}
          <div className="shrink-0 flex items-center justify-between px-3 pt-2 pb-1">
            <div className="w-8 h-1.5 rounded-full bg-border-default" />
            <div className="w-10 h-3 rounded-full bg-surface-base border border-border-strong" />
            <div className="w-8 h-1.5 rounded-full bg-border-default" />
          </div>

          {/* Cover image */}
          <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-primary/20 to-surface-overlay">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <Smartphone size={28} className="text-primary/40" />
              </div>
            )}
            {/* Gradient bottom */}
            <div
              className="absolute bottom-0 left-0 right-0 h-16"
              style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 100%)" }}
            />
          </div>

          {/* Home indicator */}
          <div className="shrink-0 flex items-center justify-center py-1.5">
            <div className="w-10 h-1 rounded-full bg-border-default" />
          </div>
        </div>

        {/* Badge estado (admin) */}
        {showBadge && (
          <div className="absolute top-3 right-3 z-10">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
              isActive
                ? "bg-success/20 text-success border border-success/30"
                : "bg-border-subtle text-content-muted border border-border-default"
            }`}>
              {isActive ? "Ativo" : "Inativo"}
            </span>
          </div>
        )}
      </div>

      {/* Info abaixo */}
      <div className="mt-3 text-center px-1">
        <p className="text-xs font-bold text-content-primary group-hover:text-primary transition-colors line-clamp-2 leading-snug">
          {name}
        </p>
        {description && (
          <p className="text-[10px] text-content-muted mt-0.5 line-clamp-1">{description}</p>
        )}
        {actionLabel && (
          <p className="text-[10px] text-primary font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {actionLabel}
          </p>
        )}
      </div>
    </div>
  );
}
