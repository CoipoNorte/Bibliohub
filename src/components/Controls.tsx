import { useState, type RefObject } from "react";
import {
  ChevronDown,
  Image as ImageIcon,
  LayoutGrid,
  RotateCcw,
  Rows3,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { SORTS, type SortId, type ViewMode } from "@/lib/github";

export interface LangCount {
  name: string;
  count: number;
}

/** Botón pequeño del selector de clasificación: todos los estados miden igual. */
function Chip({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      aria-label={label}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] transition-colors",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line-2 bg-card text-ink-2 hover:border-ink-3 hover:text-ink"
      )}
    >
      {children}
    </button>
  );
}

export function Controls({
  query,
  onQuery,
  sort,
  onSort,
  onlyImg,
  onOnlyImg,
  imgCount,
  langs,
  lang,
  onLang,
  view,
  onView,
  hasFilters,
  onReset,
  searchRef,
}: {
  query: string;
  onQuery: (q: string) => void;
  sort: SortId;
  onSort: (s: SortId) => void;
  onlyImg: boolean;
  onOnlyImg: (b: boolean) => void;
  imgCount: number;
  langs: LangCount[];
  lang: string | null;
  onLang: (l: string | null) => void;
  view: ViewMode;
  onView: (v: ViewMode) => void;
  hasFilters: boolean;
  onReset: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const activeCount = (lang ? 1 : 0) + (onlyImg ? 1 : 0);

  return (
    <div className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8 lg:px-12">
        {/* fila principal: buscar · ordenar · vista · filtros */}
        <div className="flex items-center gap-2 py-2.5 sm:gap-2.5">
          <label className="group flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-md border border-line-2 bg-card px-3 transition-colors focus-within:border-ink-3 sm:max-w-sm">
            <Search size={15} className="shrink-0 text-ink-3 transition-colors group-focus-within:text-ink" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Buscar en el catálogo…"
              aria-label="Buscar proyectos"
              className="h-full w-full min-w-0 bg-transparent text-[0.9rem] leading-none text-ink placeholder:text-ink-3/80 focus:outline-none"
            />
            {query ? (
              <button
                onClick={() => onQuery("")}
                aria-label="Limpiar búsqueda"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-3 transition-colors hover:bg-line/60 hover:text-ink"
              >
                <X size={13} />
              </button>
            ) : (
              <kbd className="key hidden shrink-0 sm:inline-flex">/</kbd>
            )}
          </label>

          {/* orden: un solo control, sin píldoras que se desalinean */}
          <div className="relative shrink-0">
            <select
              value={sort}
              onChange={(e) => onSort(e.target.value as SortId)}
              aria-label="Ordenar el catálogo"
              title="Ordenar el catálogo"
              className="h-10 w-full cursor-pointer appearance-none rounded-md border border-line-2 bg-card pl-3 pr-8 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[0.12em] text-ink-2 transition-colors hover:border-ink-3 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={13}
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-3"
            />
          </div>

          {/* vista */}
          <div
            role="group"
            aria-label="Cambiar vista"
            className="hidden h-10 shrink-0 items-center gap-0.5 rounded-md border border-line-2 bg-card p-0.5 sm:flex"
          >
            <button
              onClick={() => onView("grid")}
              aria-pressed={view === "grid"}
              title="Vista de fichas"
              className={cn(
                "flex h-full w-8 items-center justify-center rounded-[5px] transition-colors",
                view === "grid" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"
              )}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              onClick={() => onView("rows")}
              aria-pressed={view === "rows"}
              title="Vista de índice"
              className={cn(
                "flex h-full w-8 items-center justify-center rounded-[5px] transition-colors",
                view === "rows" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"
              )}
            >
              <Rows3 size={13} />
            </button>
          </div>

          {/* filtros en pantallas pequeñas */}
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="panel-filtros"
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[10.5px] uppercase leading-none tracking-[0.12em] transition-colors sm:hidden",
              open
                ? "border-ink bg-ink text-paper"
                : "border-line-2 bg-card text-ink-2 hover:border-ink-3 hover:text-ink"
            )}
          >
            <SlidersHorizontal size={14} />
            Filtros
            {activeCount > 0 && (
              <span
                className={cn(
                  "flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold",
                  open ? "bg-paper text-ink" : "bg-accent text-card"
                )}
              >
                {activeCount}
              </span>
            )}
          </button>
        </div>

        {/* fila secundaria: clasificación + imagen (plegable en móvil) */}
        <div
          id="panel-filtros"
          className={cn(
            "flex-col gap-2 border-t border-line/70 py-2.5 sm:flex sm:flex-row sm:items-center sm:gap-3",
            open ? "flex" : "hidden"
          )}
        >
          <div
            role="group"
            aria-label="Filtrar por lenguaje"
            className="chips-fade no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
          >
            <span className="mr-1 hidden shrink-0 font-mono text-[9px] uppercase leading-none tracking-[0.2em] text-ink-3 lg:inline">
              Clasificación
            </span>
            <Chip active={lang === null} onClick={() => onLang(null)} label="Ver todas las clasificaciones">
              Todas
            </Chip>
            {langs.map((l) => {
              const active = lang === l.name;
              return (
                <Chip
                  key={l.name}
                  active={active}
                  onClick={() => onLang(active ? null : l.name)}
                  label={active ? `Quitar filtro ${l.name}` : `Filtrar por ${l.name}`}
                >
                  {l.name}
                  <span
                    className={cn(
                      "text-[9px] tabular-nums",
                      active ? "text-paper/60" : "text-ink-3"
                    )}
                  >
                    {l.count}
                  </span>
                  {active && <X size={9} className="opacity-70" />}
                </Chip>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <div
              role="group"
              aria-label="Cambiar vista"
              className="flex h-8 items-center gap-0.5 rounded-full border border-line-2 bg-card p-0.5 sm:hidden"
            >
              <button
                onClick={() => onView("grid")}
                aria-pressed={view === "grid"}
                aria-label="Vista de fichas"
                className={cn(
                  "flex h-full w-7 items-center justify-center rounded-full transition-colors",
                  view === "grid" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"
                )}
              >
                <LayoutGrid size={12} />
              </button>
              <button
                onClick={() => onView("rows")}
                aria-pressed={view === "rows"}
                aria-label="Vista de índice"
                className={cn(
                  "flex h-full w-7 items-center justify-center rounded-full transition-colors",
                  view === "rows" ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"
                )}
              >
                <Rows3 size={12} />
              </button>
            </div>
            <button
              onClick={() => onOnlyImg(!onlyImg)}
              aria-pressed={onlyImg}
              title="Mostrar solo piezas con imagen"
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] transition-colors",
                onlyImg
                  ? "border-accent bg-accent text-card"
                  : "border-line-2 bg-card text-ink-2 hover:border-accent hover:text-accent"
              )}
            >
              <ImageIcon size={11} />
              Con imagen
              <span
                className={cn(
                  "text-[9px] tabular-nums",
                  onlyImg ? "text-card/70" : "text-ink-3"
                )}
              >
                {imgCount}
              </span>
            </button>

            {hasFilters && (
              <button
                onClick={onReset}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-ink-3 transition-colors hover:text-accent"
              >
                <RotateCcw size={11} /> Limpiar
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
