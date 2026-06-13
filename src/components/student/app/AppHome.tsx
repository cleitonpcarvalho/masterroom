"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, LayoutGrid } from "lucide-react";

type Banner  = { id: string; imageUrl: string; linkUrl?: string | null };
type AppCard = { id: string; imageUrl: string; title: string; description?: string | null; destUrl: string };
type App     = { id: string; name: string; banners: Banner[]; cards: AppCard[] };

export function AppHome({ app }: { app: App }) {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => {
    if (app.banners.length > 1) setCurrent((c) => (c + 1) % app.banners.length);
  }, [app.banners.length]);

  const prev = () => {
    if (app.banners.length > 1) setCurrent((c) => (c - 1 + app.banners.length) % app.banners.length);
  };

  // Auto-advance every 5s
  useEffect(() => {
    if (app.banners.length <= 1) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next, app.banners.length]);

  return (
    <div className="flex flex-col">
      {/* ── Banner Carousel ─────────────────────────────────────── */}
      {app.banners.length > 0 ? (
        <div className="relative w-full aspect-video bg-surface-elevated overflow-hidden select-none">
          {/* Slides */}
          <div
            className="flex h-full transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${current * 100}%)` }}
          >
            {app.banners.map((b) => (
              <div key={b.id} className="shrink-0 w-full h-full">
                {b.linkUrl ? (
                  <a href={b.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                    <img src={b.imageUrl} alt="" className="w-full h-full object-cover" />
                  </a>
                ) : (
                  <img src={b.imageUrl} alt="" className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>

          {/* Arrows */}
          {app.banners.length > 1 && (
            <>
              <button onClick={prev}
                className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button onClick={next}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60 transition-colors">
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Dots */}
          {app.banners.length > 1 && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
              {app.banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === current ? "w-4 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full aspect-video bg-surface-elevated flex flex-col items-center justify-center gap-2 text-content-muted border-b border-border-subtle">
          <ImageIcon size={24} />
          <p className="text-xs">Banners em breve</p>
        </div>
      )}

      {/* ── Cards Grid ──────────────────────────────────────────── */}
      <div className="p-4">
        {app.cards.length > 0 ? (
          <>
            <p className="text-xs font-semibold text-content-secondary uppercase tracking-wide mb-3">
              Conteúdo
            </p>
            <div className="grid grid-cols-2 gap-3">
              {app.cards.map((card) => (
                <Link key={card.id} href={card.destUrl}>
                  <div className="group rounded-xl overflow-hidden bg-surface-elevated border border-border-subtle hover:border-primary/40 transition-all hover:shadow-glow-sm active:scale-95">
                    {/* Image square */}
                    <div className="aspect-square overflow-hidden bg-surface-overlay">
                      {card.imageUrl ? (
                        <img
                          src={card.imageUrl}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <LayoutGrid size={24} className="text-content-muted" />
                        </div>
                      )}
                    </div>
                    {/* Label */}
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-content-primary line-clamp-2 leading-snug">
                        {card.title}
                      </p>
                      {card.description && (
                        <p className="text-[10px] text-content-muted mt-0.5 line-clamp-2">
                          {card.description}
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <LayoutGrid size={24} className="text-content-muted" />
            <p className="text-sm text-content-muted">Conteúdo em breve</p>
          </div>
        )}
      </div>
    </div>
  );
}
