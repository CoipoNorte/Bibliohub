import { useRef, type ReactNode } from "react";
import { motion, useDragControls } from "framer-motion";
import { Image as ImageIcon, RotateCcw } from "lucide-react";
import { cn } from "@/utils/cn";
import type { LangCount } from "@/components/Controls";
import { SORTS, type SortId } from "@/lib/github";
import { shouldDismiss, useDialogFocus } from "@/lib/dialog";

function Option({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-3.5 font-mono text-[11px] uppercase leading-none tracking-[0.06em] transition-colors",
        active ? "border-ink bg-ink text-paper" : "border-line-2 bg-paper text-ink-2"
      )}
    >
      {children}
    </button>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={title} className="border-b border-line px-4 py-4 last:border-b-0">
      <h3 className="mb-2.5 font-mono text-[10px] uppercase leading-none tracking-[0.18em] text-ink-2">
        {title}
      </h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

/** Hoja inferior de filtros y orden (solo móvil). */
export function FilterSheet({
  sort,
  onSort,
  langs,
  lang,
  onLang,
  onlyImg,
  onOnlyImg,
  imgCount,
  resultCount,
  hasFilters,
  onReset,
  onClose,
}: {
  sort: SortId;
  onSort: (s: SortId) => void;
  langs: LangCount[];
  lang: string | null;
  onLang: (l: string | null) => void;
  onlyImg: boolean;
  onOnlyImg: (b: boolean) => void;
  imgCount: number;
  resultCount: number;
  hasFilters: boolean;
  onReset: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const drag = useDragControls();
  useDialogFocus(panelRef);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end bg-ink/55"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Filtros y orden"
    >
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "tween", duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        onDragEnd={(_, i) => shouldDismiss(i.offset.y, i.velocity.y) && onClose()}
        className="flex max-h-[85dvh] w-full flex-col rounded-t-xl border-t border-ink/70 bg-card outline-none"
      >
        <div
          onPointerDown={(e) => drag.start(e)}
          className="shrink-0 cursor-grab touch-none border-b border-line px-4 pb-3 pt-2.5"
        >
          <div className="mx-auto h-1 w-10 rounded-full bg-line-2" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-semibold leading-none text-ink">
            Filtros y orden
          </h2>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <Group title="Clasificación">
            <Option active={lang === null} onClick={() => onLang(null)}>
              Todas
            </Option>
            {langs.map((l) => (
              <Option
                key={l.name}
                active={lang === l.name}
                onClick={() => onLang(lang === l.name ? null : l.name)}
              >
                {l.name}
                <span className="tabular-nums opacity-65">{l.count}</span>
              </Option>
            ))}
          </Group>
          <Group title="Imagen">
            <Option active={onlyImg} onClick={() => onOnlyImg(!onlyImg)}>
              <ImageIcon size={14} />
              Solo con imagen
              <span className="tabular-nums opacity-65">{imgCount}</span>
            </Option>
          </Group>
          <Group title="Orden">
            {SORTS.map((s) => (
              <Option key={s.id} active={sort === s.id} onClick={() => onSort(s.id)}>
                {s.label}
              </Option>
            ))}
          </Group>
        </div>

        <div className="flex shrink-0 gap-2 border-t border-line px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <button
            onClick={onReset}
            disabled={!hasFilters}
            className="inline-flex h-12 items-center gap-2 rounded-md border border-line-2 px-4 font-mono text-[11px] uppercase leading-none tracking-[0.06em] text-ink-2 disabled:opacity-40"
          >
            <RotateCcw size={14} /> Limpiar
          </button>
          <button
            onClick={onClose}
            className="h-12 flex-1 rounded-md bg-accent px-4 font-mono text-[12px] font-bold uppercase leading-none tracking-[0.06em] text-card active:bg-accent-deep"
          >
            Ver {resultCount} {resultCount === 1 ? "registro" : "registros"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
