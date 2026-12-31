import { ArrowUp, LayoutGrid, Rows3, Search, SlidersHorizontal } from "lucide-react";
import type { ViewMode } from "@/lib/github";

const ITEM =
  "relative flex h-14 flex-1 flex-col items-center justify-center gap-1.5 font-mono text-[10px] uppercase leading-none tracking-[0.06em] text-ink-2 transition-colors active:bg-line/50 active:text-ink";

/** Barra inferior en móvil: todo lo frecuente queda al alcance del pulgar. */
export function MobileBar({
  view,
  activeCount,
  filtersOpen,
  onSearch,
  onFilters,
  onView,
  onTop,
}: {
  view: ViewMode;
  activeCount: number;
  filtersOpen: boolean;
  onSearch: () => void;
  onFilters: () => void;
  onView: (v: ViewMode) => void;
  onTop: () => void;
}) {
  const next: ViewMode = view === "grid" ? "rows" : "grid";
  return (
    <nav
      aria-label="Acciones del catálogo"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line-2 bg-card pb-[env(safe-area-inset-bottom)] sm:hidden"
    >
      <button onClick={onSearch} className={ITEM}>
        <Search size={19} />
        Buscar
      </button>
      <button
        onClick={onFilters}
        aria-haspopup="dialog"
        aria-expanded={filtersOpen}
        aria-label={activeCount ? `Filtros, ${activeCount} activos` : "Filtros"}
        className={ITEM}
      >
        <span className="relative">
          <SlidersHorizontal size={19} />
          {activeCount > 0 && (
            <span className="absolute -right-3 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold tracking-normal text-card">
              {activeCount}
            </span>
          )}
        </span>
        Filtros
      </button>
      <button
        onClick={() => onView(next)}
        aria-label={next === "rows" ? "Cambiar a vista de índice" : "Cambiar a vista de fichas"}
        className={ITEM}
      >
        {next === "rows" ? <Rows3 size={19} /> : <LayoutGrid size={19} />}
        {next === "rows" ? "Índice" : "Fichas"}
      </button>
      <button onClick={onTop} aria-label="Volver arriba" className={ITEM}>
        <ArrowUp size={19} />
        Subir
      </button>
    </nav>
  );
}
