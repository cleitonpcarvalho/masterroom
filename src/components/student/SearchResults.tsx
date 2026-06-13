"use client";

import { useState, useEffect, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, BookOpen, Play, Loader2, X } from "lucide-react";
import { searchStudentContent } from "@/actions/student/search.actions";
import { PageHeader } from "@/components/ui/PageHeader";

type SearchData = Awaited<ReturnType<typeof searchStudentContent>>;

function useDebounce(value: string, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

interface Props { initialQuery: string }

export function SearchResults({ initialQuery }: Props) {
  const router = useRouter();
  const [query, setQuery]     = useState(initialQuery);
  const [results, setResults] = useState<SearchData | null>(null);
  const [isPending, start]    = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounced = useDebounce(query);

  // Auto-focus
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Pesquisa ao digitar (debounced)
  useEffect(() => {
    if (debounced.trim().length < 2) { setResults(null); return; }
    start(async () => {
      const data = await searchStudentContent(debounced);
      setResults(data);
    });
  }, [debounced]);

  // Actualizar URL sem navegar
  useEffect(() => {
    const url = query.trim() ? `/student/buscar?q=${encodeURIComponent(query.trim())}` : "/student/buscar";
    window.history.replaceState(null, "", url);
  }, [query]);

  const total = (results?.courses.length ?? 0) + (results?.lessons.length ?? 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Buscar" description="Pesquise cursos e aulas disponíveis." />

      {/* Input de pesquisa */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setQuery("")}
          placeholder="Buscar cursos, aulas…"
          className="w-full h-11 pl-10 pr-10 rounded-xl bg-surface-interactive border border-border-default text-sm text-content-primary placeholder:text-content-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted hover:text-content-primary transition-colors"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Estado vazio */}
      {!query.trim() && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-content-muted">
          <Search size={36} className="opacity-30" />
          <p className="text-sm">Digite algo para pesquisar.</p>
        </div>
      )}

      {/* Mínimo de caracteres */}
      {query.trim().length === 1 && (
        <p className="text-sm text-content-muted text-center py-8">
          Digite pelo menos 2 caracteres…
        </p>
      )}

      {/* Loading */}
      {isPending && query.trim().length >= 2 && (
        <div className="flex items-center justify-center gap-2 py-12 text-content-muted">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-sm">A pesquisar…</span>
        </div>
      )}

      {/* Sem resultados */}
      {!isPending && results && total === 0 && (
        <div className="flex flex-col items-center gap-3 py-16 text-center text-content-muted">
          <Search size={32} className="opacity-30" />
          <p className="text-sm font-medium">Nenhum resultado para "{query}"</p>
          <p className="text-xs">Verifique o texto ou tente outro termo.</p>
        </div>
      )}

      {/* Resultados */}
      {!isPending && results && total > 0 && (
        <div className="space-y-6">
          <p className="text-xs text-content-muted">
            {total} resultado{total !== 1 ? "s" : ""} para <span className="font-medium text-content-secondary">"{query}"</span>
          </p>

          {/* Cursos */}
          {results.courses.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-content-muted uppercase tracking-wide flex items-center gap-1.5">
                <BookOpen size={12} /> Cursos ({results.courses.length})
              </h2>
              <div className="space-y-2">
                {results.courses.map((c) => (
                  <Link key={c.id} href={c.href}
                    className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised border border-border-subtle hover:border-primary/30 hover:bg-surface-elevated transition-all group">
                    <div className="w-10 h-10 rounded-lg bg-surface-overlay overflow-hidden shrink-0">
                      {c.imageUrl
                        ? <img src={c.imageUrl} alt={c.title} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center"><BookOpen size={16} className="text-content-muted" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-content-primary group-hover:text-primary transition-colors line-clamp-1">
                        {c.title}
                      </p>
                      <p className="text-xs text-content-muted">{c.fieldName}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Aulas */}
          {results.lessons.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-xs font-semibold text-content-muted uppercase tracking-wide flex items-center gap-1.5">
                <Play size={12} /> Aulas ({results.lessons.length})
              </h2>
              <div className="space-y-2">
                {results.lessons.map((l) => (
                  <Link key={l.id} href={l.href}
                    className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised border border-border-subtle hover:border-primary/30 hover:bg-surface-elevated transition-all group">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Play size={15} className="text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-content-primary group-hover:text-primary transition-colors line-clamp-1">
                        {l.title}
                      </p>
                      <p className="text-xs text-content-muted line-clamp-1">
                        {l.fieldName} · {l.courseTitle} · {l.moduleTitle}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
