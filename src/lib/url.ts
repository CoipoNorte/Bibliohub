import type { SortId, ViewMode } from "@/lib/github";

// ─────────────────────────────────────────────────────────────
//  Estado de navegación en la URL. Permite compartir una vista
//  filtrada y abrir una ficha concreta con un enlace directo.
//
//    ?q=ajedrez&orden=az&lenguaje=TypeScript&imagen=1&vista=filas&ficha=Raton
// ─────────────────────────────────────────────────────────────

export interface UrlState {
  q: string;
  sort: SortId;
  lang: string | null;
  onlyImg: boolean;
  view: ViewMode;
  ficha: string | null;
}

const SORT_IDS: SortId[] = ["recent", "oldest", "az", "za", "stars"];

const BASE: UrlState = {
  q: "",
  sort: "recent",
  lang: null,
  onlyImg: false,
  view: "grid",
  ficha: null,
};

export function readUrl(): UrlState {
  if (typeof window === "undefined") return BASE;
  const p = new URLSearchParams(window.location.search);
  const sort = p.get("orden");
  return {
    q: p.get("q") ?? "",
    sort: SORT_IDS.includes(sort as SortId) ? (sort as SortId) : "recent",
    lang: p.get("lenguaje"),
    onlyImg: p.get("imagen") === "1",
    view: p.get("vista") === "filas" ? "rows" : "grid",
    ficha: p.get("ficha"),
  };
}

export function writeUrl(state: UrlState, mode: "push" | "replace" = "replace") {
  if (typeof window === "undefined") return;
  const p = new URLSearchParams();
  const q = state.q.trim();
  if (q) p.set("q", q);
  if (state.sort !== "recent") p.set("orden", state.sort);
  if (state.lang) p.set("lenguaje", state.lang);
  if (state.onlyImg) p.set("imagen", "1");
  if (state.view === "rows") p.set("vista", "filas");
  if (state.ficha) p.set("ficha", state.ficha);

  const qs = p.toString();
  // `pushed` distingue una ficha abierta desde el catálogo de un enlace directo
  const prev = window.history.state as { pushed?: boolean } | null;
  const pushed = Boolean(state.ficha) && (mode === "push" || Boolean(prev?.pushed));
  const entry = { ficha: state.ficha, pushed };
  const url = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
  try {
    if (mode === "push") window.history.pushState(entry, "", url);
    else window.history.replaceState(entry, "", url);
  } catch {
    /* historial bloqueado */
  }
}

/** ¿La ficha actual se abrió desde el catálogo (y «atrás» vuelve a él)? */
export function hasFichaEntry(): boolean {
  if (typeof window === "undefined") return false;
  const state = window.history.state as { ficha?: string | null; pushed?: boolean } | null;
  return Boolean(state?.ficha && state.pushed);
}
