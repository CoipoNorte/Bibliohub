import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw, RotateCcw, Stamp } from "lucide-react";
import { Hero } from "@/components/Hero";
import { Controls } from "@/components/Controls";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectRow } from "@/components/ProjectRow";
import { DetailModal } from "@/components/DetailModal";
import { Footer } from "@/components/Footer";
import {
  fetchRepos,
  fmtRelative,
  getFallbackRepos,
  getLastSync,
  haystack,
  normalize,
  SORTS,
  sortRepos,
  type Repo,
  type SortId,
  type ViewMode,
} from "@/lib/github";
import { hasFichaEntry, readUrl, writeUrl } from "@/lib/url";

const PAGE = 24;

export default function App() {
  const [initial] = useState(readUrl);

  const [repos, setRepos] = useState<Repo[]>(() => getFallbackRepos());
  const [live, setLive] = useState(false);
  const [query, setQuery] = useState(initial.q);
  const [sort, setSort] = useState<SortId>(initial.sort);
  const [onlyImg, setOnlyImg] = useState(initial.onlyImg);
  const [lang, setLang] = useState<string | null>(initial.lang);
  const [view, setView] = useState<ViewMode>(initial.view);
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<string | null>(initial.ficha);
  const [syncing, setSyncing] = useState(false);
  const [syncAt, setSyncAt] = useState<number | null>(() => getLastSync());
  const searchRef = useRef<HTMLInputElement | null>(null);
  const selectedRef = useRef<string | null>(initial.ficha);

  // ── navegación: la URL es la fuente de verdad ──
  const navigate = useCallback(
    (ficha: string | null, mode: "push" | "replace" = "replace") => {
      writeUrl({ q: query, sort, lang, onlyImg, view, ficha }, mode);
    },
    [query, sort, lang, onlyImg, view]
  );

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  // filtros → URL (sin crear entradas nuevas en el historial)
  useEffect(() => {
    writeUrl({ q: query, sort, lang, onlyImg, view, ficha: selectedRef.current });
  }, [query, sort, lang, onlyImg, view]);

  // el botón atrás/adelante del navegador restaura la vista
  useEffect(() => {
    const onPop = () => {
      const s = readUrl();
      setQuery(s.q);
      setSort(s.sort);
      setLang(s.lang);
      setOnlyImg(s.onlyImg);
      setView(s.view);
      setSelected(s.ficha);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // ── sincronización con GitHub (al cargar y bajo demanda) ──
  const doSync = useCallback(() => {
    setSyncing(true);
    fetchRepos()
      .then(({ repos }) => {
        setRepos(repos);
        setLive(true);
        setSyncAt(Date.now());
      })
      .catch(() => setLive(false))
      .finally(() => setSyncing(false));
  }, []);

  useEffect(() => {
    doSync();
  }, [doSync]);

  // reloj suave para refrescar los textos relativos ("hace 3 min")
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 45_000);
    return () => clearInterval(t);
  }, []);

  // reinicia la paginación al cambiar filtros
  useEffect(() => {
    setLimit(PAGE);
  }, [query, sort, onlyImg, lang, view]);

  // ── derivados ──
  const langs = useMemo(() => {
    const map = new Map<string, number>();
    repos.forEach((r) => {
      const l = r.language;
      if (l) map.set(l, (map.get(l) ?? 0) + 1);
    });
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [repos]);

  const imgCount = useMemo(() => repos.filter((r) => r.img).length, [repos]);

  const lastPush = useMemo(
    () =>
      repos.reduce(
        (max, r) => (r.pushed_at > max ? r.pushed_at : max),
        repos[0]?.pushed_at ?? new Date().toISOString()
      ),
    [repos]
  );

  const filtered = useMemo(() => {
    const tokens = query.trim().split(/\s+/).filter(Boolean);
    let out = repos;
    if (lang) out = out.filter((r) => r.language === lang);
    if (onlyImg) out = out.filter((r) => Boolean(r.img));
    if (tokens.length) {
      const normed = tokens.map(normalize);
      out = out.filter((r) => {
        const h = haystack(r);
        return normed.every((t) => h.includes(t));
      });
    }
    return sortRepos(out, sort);
  }, [repos, query, sort, onlyImg, lang]);

  const visible = filtered.slice(0, limit);
  const hasFilters = query.trim() !== "" || onlyImg || lang !== null;

  // ── ficha seleccionada ──
  // si el enlace directo apunta a una ficha fuera del filtro actual, se abre igual
  const pool = useMemo(
    () => (selected && !filtered.some((r) => r.name === selected) ? repos : filtered),
    [filtered, repos, selected]
  );
  const selectedIndex = selected ? pool.findIndex((r) => r.name === selected) : -1;
  const selectedRepo = selectedIndex >= 0 ? pool[selectedIndex] : null;

  const openRepo = useCallback(
    (r: Repo) => {
      navigate(r.name, "push");
      setSelected(r.name);
    },
    [navigate]
  );

  const closeModal = useCallback(() => {
    if (hasFichaEntry()) {
      window.history.back();
      return;
    }
    navigate(null);
    setSelected(null);
  }, [navigate]);

  const gotoIndex = useCallback(
    (i: number) => {
      if (!pool.length) return;
      const next = ((i % pool.length) + pool.length) % pool.length;
      const name = pool[next].name;
      navigate(name);
      setSelected(name);
    },
    [pool, navigate]
  );

  // ── teclado ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape" && selected) {
        closeModal();
      } else if (selected && e.key === "ArrowRight") {
        gotoIndex(selectedIndex + 1);
      } else if (selected && e.key === "ArrowLeft") {
        gotoIndex(selectedIndex - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, selectedIndex, gotoIndex, closeModal]);

  // bloquea el scroll del fondo cuando hay ficha abierta
  useEffect(() => {
    document.body.style.overflow = selected ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [selected]);

  // carga progresiva al llegar al final de la estantería
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setLimit((l) => (l < filtered.length ? l + PAGE : l));
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length, visible.length]);

  const handleEnrich = useCallback((name: string, imgs: string[]) => {
    setRepos((rs) =>
      rs.map((r) =>
        r.name === name
          ? {
              ...r,
              scanned: true,
              gallery: r.gallery ?? (imgs.length ? imgs : undefined),
              img: r.img ?? imgs[0] ?? null,
            }
          : r
      )
    );
  }, []);

  const resetFilters = () => {
    setQuery("");
    setOnlyImg(false);
    setLang(null);
  };

  const sortLabel = useMemo(
    () => SORTS.find((s) => s.id === sort)?.label ?? "Recientes",
    [sort]
  );

  return (
    <div className="min-h-screen">
      <div className="grain-overlay" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <a
        href="#catalogo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-[11px] focus:uppercase focus:tracking-widest focus:text-paper"
      >
        Saltar al catálogo
      </a>

      <Hero
        total={repos.length}
        imgCount={imgCount}
        langCount={langs.length}
        lastPush={lastPush}
        live={live}
      />

      <main id="catalogo" className="scroll-mt-32">
        <Controls
          query={query}
          onQuery={setQuery}
          sort={sort}
          onSort={setSort}
          onlyImg={onlyImg}
          onOnlyImg={setOnlyImg}
          imgCount={imgCount}
          langs={langs}
          lang={lang}
          onLang={setLang}
          view={view}
          onView={setView}
          hasFilters={hasFilters}
          onReset={resetFilters}
          searchRef={searchRef}
        />

        <section className="mx-auto max-w-[1400px] px-4 sm:px-8 lg:px-12">
          {/* línea de estado */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line py-2.5">
            <p
              aria-live="polite"
              className="font-mono text-[10px] uppercase leading-none tracking-[0.18em] text-ink-3"
            >
              <span className="text-ink">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "registro" : "registros"}
              {filtered.length > 0 && (
                <span className="hidden sm:inline">
                  {" · "}en pantalla <span className="text-ink-2">{visible.length}</span>
                </span>
              )}
              {" · "}orden <span className="text-ink-2">{sortLabel}</span>
              {lang && <span className="text-accent"> · {lang}</span>}
              {onlyImg && <span className="text-accent"> · con imagen</span>}
            </p>
            <button
              onClick={doSync}
              disabled={syncing}
              title={live ? "Volver a sincronizar con GitHub" : "Reintentar sincronización con GitHub"}
              className="inline-flex h-7 items-center gap-1.5 rounded-full border border-line-2 px-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.12em] text-ink-2 transition-colors hover:border-ink-3 hover:text-accent disabled:opacity-50"
            >
              <RefreshCw size={11} className={syncing ? "animate-spin" : ""} />
              {syncAt ? `sync ${fmtRelative(new Date(syncAt).toISOString())}` : "sincronizar"}
            </button>
          </div>

          {/* resultados */}
          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center py-24 text-center"
            >
              <div className="stamp-frame flex rotate-[-4deg] items-center gap-2.5 rounded-[3px] px-5 py-3 text-accent">
                <Stamp size={18} />
                <span className="font-mono text-sm font-bold uppercase tracking-[0.3em]">
                  Sin resultados
                </span>
              </div>
              <p className="mt-6 max-w-xs text-[0.9rem] leading-relaxed text-ink-2">
                Ningún registro del catálogo coincide con esa consulta. Prueba
                con otro término o retira algún filtro.
              </p>
              <button
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-sm border border-ink/70 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                <RotateCcw size={12} /> Restablecer catálogo
              </button>
            </motion.div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-1 gap-5 py-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((repo, i) => (
                <ProjectCard key={repo.name} repo={repo} index={i} onOpen={openRepo} />
              ))}
            </div>
          ) : (
            <div className="py-3">
              <div className="hidden grid-cols-[3.6rem_minmax(0,1.2fr)_minmax(0,1fr)_7rem_6.5rem] gap-x-4 border-b border-ink/40 px-2 pb-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-ink-3 sm:grid">
                <span>Nº</span>
                <span>Título</span>
                <span>Reseña</span>
                <span>Clasif.</span>
                <span className="text-right">Revisión</span>
              </div>
              {visible.map((repo, i) => (
                <ProjectRow key={repo.name} repo={repo} index={i} onOpen={openRepo} />
              ))}
            </div>
          )}

          {/* carga progresiva */}
          {visible.length < filtered.length && (
            <div ref={sentinelRef} className="flex flex-col items-center gap-2 pb-8">
              <button
                onClick={() => setLimit((l) => l + PAGE)}
                className="group inline-flex items-center gap-3 rounded-md border border-line-2 bg-card px-6 py-3 font-mono text-[11px] uppercase leading-none tracking-[0.22em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
              >
                Cargar más registros
                <span className="rounded-sm bg-paper-2 px-1.5 py-0.5 text-[9px] tabular-nums text-ink-3 group-hover:bg-paper/15 group-hover:text-paper/70">
                  +{Math.min(PAGE, filtered.length - visible.length)}
                </span>
              </button>
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-3">
                o sigue bajando
              </span>
            </div>
          )}
        </section>
      </main>

      <Footer langs={langs} total={repos.length} />

      {/* ficha */}
      <AnimatePresence>
        {selectedRepo && (
          <DetailModal
            key={selectedRepo.name}
            repo={selectedRepo}
            index={Math.max(selectedIndex, 0)}
            total={pool.length}
            onClose={closeModal}
            onPrev={() => gotoIndex(selectedIndex - 1)}
            onNext={() => gotoIndex(selectedIndex + 1)}
            onEnrich={handleEnrich}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
