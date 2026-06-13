"use client";

import { useEffect, useState } from "react";
import { Lock, Clock } from "lucide-react";
import type { Idioma } from "@/lib/i18n/translations";

interface DripCountdownProps {
  releaseDate: Date;
  idioma:      Idioma;
}

interface TimeLeft {
  days:    number;
  hours:   number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(releaseDate: Date): TimeLeft {
  const diff = Math.max(0, new Date(releaseDate).getTime() - Date.now());
  return {
    days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function DripCountdown({ releaseDate, idioma }: DripCountdownProps) {
  const isES = idioma === "ES";
  const [time, setTime] = useState<TimeLeft>(calcTimeLeft(releaseDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(calcTimeLeft(releaseDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [releaseDate]);

  const pad = (n: number) => String(n).padStart(2, "0");

  const releaseDateFormatted = new Date(releaseDate).toLocaleDateString(
    isES ? "es-ES" : "pt-BR",
    { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }
  );

  return (
    <div className="w-full aspect-video rounded-xl bg-surface-raised border border-border-subtle flex flex-col items-center justify-center gap-6 p-8">
      {/* Ícone */}
      <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
        <Lock size={28} className="text-primary" />
      </div>

      {/* Texto */}
      <div className="text-center space-y-1">
        <h3 className="text-lg font-bold text-content-primary">
          {isES ? "Clase disponible pronto" : "Aula disponível em breve"}
        </h3>
        <p className="text-sm text-content-muted">
          {isES
            ? `Esta clase se liberará el ${releaseDateFormatted}`
            : `Esta aula será liberada em ${releaseDateFormatted}`
          }
        </p>
      </div>

      {/* Cronômetro */}
      <div className="flex items-center gap-3">
        {time.days > 0 && (
          <>
            <TimeUnit value={time.days}  label={isES ? "días"    : "dias"}    />
            <Separator />
          </>
        )}
        <TimeUnit value={time.hours}   label={isES ? "horas"   : "horas"}   />
        <Separator />
        <TimeUnit value={time.minutes} label={isES ? "minutos" : "minutos"} />
        <Separator />
        <TimeUnit value={time.seconds} label={isES ? "seg"     : "seg"}     />
      </div>

      {/* Aviso */}
      <div className="flex items-center gap-2 text-xs text-content-muted bg-surface-elevated px-4 py-2 rounded-full border border-border-subtle">
        <Clock size={12} className="text-primary" />
        {isES
          ? "El contenido se desbloqueará automáticamente cuando llegue el momento"
          : "O conteúdo será liberado automaticamente quando chegar o momento"
        }
      </div>
    </div>
  );
}

function TimeUnit({ value, label }: { value: number; label: string }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-16 h-16 rounded-xl bg-surface-elevated border border-border-default flex items-center justify-center">
        <span className="text-2xl font-bold text-content-primary font-mono tabular-nums">
          {pad(value)}
        </span>
      </div>
      <span className="text-[10px] text-content-muted uppercase tracking-wide">{label}</span>
    </div>
  );
}

function Separator() {
  return <span className="text-2xl font-bold text-content-muted pb-5">:</span>;
}
