import { useEffect, useRef, useState } from "react";
import { motion, useDragControls } from "framer-motion";
import {
  ArrowUpRight,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  GitFork,
  Globe,
  Loader2,
  ScanSearch,
  Star,
  X,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { Cover, GenerativeCover } from "@/components/Cover";
import { GhIcon } from "@/components/icons";
import { shouldDismiss, useDialogFocus, useIsMobile } from "@/lib/dialog";
import {
  demoUrl,
  fmtDate,
  fmtRelative,
  fmtSize,
  scanRepoImages,
  type Repo,
} from "@/lib/github";

const pad = (n: number) => String(n + 1).padStart(3, "0");

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/70 py-1.5 last:border-b-0">
      <dt className="shrink-0 font-mono text-[9.5px] uppercase leading-none tracking-[0.18em] text-ink-3">
        {k}
      </dt>
      <dd className="min-w-0 break-words text-right text-[0.8rem] leading-snug text-ink">{v}</dd>
    </div>
  );
}

const NAV =
  "inline-flex h-12 items-center gap-1.5 px-2 font-mono text-[11px] uppercase leading-none tracking-[0.06em] text-ink-2 transition-colors hover:text-accent disabled:opacity-30 sm:h-8 sm:text-[10px] sm:pointer-coarse:h-11";

export function DetailModal({
  repo,
  index,
  total,
  onClose,
  onPrev,
  onNext,
  onEnrich,
}: {
  repo: Repo;
  index: number;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnrich: (name: string, imgs: string[]) => void;
}) {
  const [activeImg, setActiveImg] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsMobile();
  const drag = useDragControls();
  // sentido del último cambio de ficha: 0 al abrir, para no animar dos veces
  const [dir, setDir] = useState(0);
  const go = (d: 1 | -1) => {
    if (total < 2) return;
    setDir(d);
    if (d > 0) onNext();
    else onPrev();
  };
  const demo = demoUrl(repo);
  const images = repo.gallery ?? (repo.img ? [repo.img] : []);
  const showGallery = images.length > 1;

  useEffect(() => {
    setActiveImg(0);
    setCopied(false);
  }, [repo.name]);

  useDialogFocus(panelRef);

  // escaneo perezoso del README para descubrir imágenes
  useEffect(() => {
    setScanning(false);
    if (repo.scanned) return;
    let alive = true;
    setScanning(true);
    scanRepoImages(repo).then((imgs) => {
      if (!alive) return;
      setScanning(false);
      onEnrich(repo.name, imgs);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo.name]);

  const copyClone = async () => {
    try {
      await navigator.clipboard.writeText(`git clone ${repo.html_url}.git`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* portapapeles bloqueado */
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden bg-ink/55 sm:items-center sm:p-6 sm:backdrop-blur-[3px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${repo.name}`}
    >
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={isMobile ? { y: "100%" } : { opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          isMobile
            ? { y: "100%", transition: { duration: 0.2, ease: "easeIn" } }
            : { opacity: 0, y: 18, scale: 0.98, transition: { duration: 0.16 } }
        }
        transition={
          isMobile
            ? { type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }
            : { type: "spring", stiffness: 260, damping: 28 }
        }
        drag={isMobile ? "y" : false}
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        onDragEnd={(_, i) => shouldDismiss(i.offset.y, i.velocity.y) && onClose()}
        className="flex h-[92dvh] w-full min-w-0 max-w-[920px] flex-col overflow-hidden rounded-t-xl border-t border-ink/70 bg-card outline-none sm:h-auto sm:max-h-[94dvh] sm:rounded-md sm:border sm:shadow-[10px_10px_0_rgba(30,27,20,0.85)]"
      >
        {/* cabecera fija: en móvil también es el asa para arrastrar y cerrar */}
        <div
          onPointerDown={(e) => isMobile && drag.start(e)}
          className="relative flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 pb-3 pt-5 max-sm:touch-none sm:px-5 sm:py-2.5"
        >
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-line-2 sm:hidden"
          />
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] uppercase leading-none tracking-[0.2em] text-ink-3">
            <BookMarked size={12} className="shrink-0 text-accent" />
            <span className="truncate">
              Ficha catalográfica · <span className="text-ink">Nº {pad(index)}</span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="stamp-frame hidden rotate-2 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-accent sm:block">
              Biblioteca del Coipo
            </span>
            <button
              onClick={onClose}
              aria-label="Cerrar ficha"
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-line-2 pointer-coarse:h-11 pointer-coarse:w-11 sm:flex text-ink-2 transition-colors hover:border-accent hover:bg-accent hover:text-card"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* cuerpo desplazable */}
        <motion.div
          key={repo.name}
          initial={dir ? { opacity: 0, x: dir * 28 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onPanEnd={(e, i) => {
            // deslizar en horizontal pasa de ficha; con ratón se respeta la selección de texto
            if ((e as PointerEvent).pointerType !== "touch") return;
            const { x, y } = i.offset;
            if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.5) go(x < 0 ? 1 : -1);
          }}
          className="min-h-0 flex-1 touch-pan-y overflow-y-auto overflow-x-hidden overscroll-contain"
        >
          <div className="grid grid-cols-1 gap-0 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
            {/* columna visual */}
            <div className="flex min-w-0 flex-col border-b border-line md:border-r md:border-b-0">
              <div className="relative p-4 pb-2">
                {images.length ? (
                  <Cover
                    key={images[activeImg] ?? images[0]}
                    repo={{ ...repo, img: images[activeImg] ?? images[0] }}
                    tag={`exp. ${pad(index)}`}
                    className="aspect-[4/3] w-full rounded-[3px] border border-line-2"
                  />
                ) : (
                  <GenerativeCover
                    name={repo.name}
                    tag={`exp. ${pad(index)}`}
                    className="aspect-[4/3] w-full rounded-[3px] border border-line-2"
                  />
                )}
                {scanning && (
                  <div className="absolute right-6 top-6 flex items-center gap-1.5 rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[9px] uppercase leading-none tracking-widest text-paper backdrop-blur-sm">
                    <Loader2 size={10} className="animate-spin" /> escaneando archivo
                  </div>
                )}
              </div>

              {showGallery && (
                <div className="no-scrollbar flex touch-pan-x gap-2 overflow-x-auto px-4 pb-3">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setActiveImg(i)}
                      aria-label={`Ver pieza visual ${i + 1}`}
                      aria-pressed={i === activeImg}
                      className={cn(
                        "relative h-14 w-20 shrink-0 overflow-hidden rounded-[2px] border transition-colors",
                        i === activeImg
                          ? "border-accent ring-1 ring-accent"
                          : "border-line-2 opacity-60 hover:opacity-100"
                      )}
                    >
                      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
                <div className="flex items-center gap-3 font-mono text-[10px] uppercase leading-none tracking-widest text-ink-3">
                  <span className="flex items-center gap-1 text-ink-2">
                    <Star size={11} className="fill-gold text-gold" /> {repo.stargazers_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork size={11} /> {repo.forks_count}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye size={11} /> {fmtSize(repo.size)}
                  </span>
                </div>
                {!images.length && !scanning && (
                  <span className="flex items-center gap-1 font-mono text-[9px] uppercase leading-none tracking-widest text-ink-3">
                    <ScanSearch size={10} /> sin registro visual
                  </span>
                )}
              </div>
            </div>

            {/* columna datos */}
            <div className="flex min-w-0 flex-col p-4 sm:p-5">
              <h2 className="font-display text-[1.85rem] font-semibold leading-[1.04] tracking-[-0.01em] text-ink sm:text-[2rem]">
                {repo.name}
              </h2>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-ink-2">
                {repo.description ?? "Registro sin descripción archivada."}
              </p>

              {repo.topics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {repo.topics.slice(0, 8).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-line bg-paper px-2 py-0.5 font-mono text-[9.5px] uppercase leading-none tracking-wider text-ink-2"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <dl className="mt-4 rounded-[3px] border border-line bg-paper px-3 py-1.5">
                <Field k="Clasificación" v={repo.language ?? "texto plano"} />
                <Field k="Incorporación" v={fmtDate(repo.created_at)} />
                <Field k="Última revisión" v={`${fmtDate(repo.pushed_at)} (${fmtRelative(repo.pushed_at)})`} />
                <Field k="Volumen" v={fmtSize(repo.size)} />
                <Field
                  k="Licencia"
                  v={
                    repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION"
                      ? repo.license.spdx_id
                      : "sin registrar"
                  }
                />
                <Field k="Estado" v={repo.archived ? "archivado" : "en circulación"} />
              </dl>

              <div className="mt-4 hidden flex-wrap gap-2 sm:flex">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-2 rounded-sm border border-accent bg-accent px-3.5 font-mono text-[11px] font-bold uppercase leading-none tracking-widest text-card transition-colors hover:bg-accent-deep"
                >
                  <GhIcon size={13} /> Ver en GitHub <ArrowUpRight size={12} />
                </a>
                {demo && (
                  <a
                    href={demo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-2 rounded-sm border border-ink/60 bg-card px-3.5 font-mono text-[11px] font-bold uppercase leading-none tracking-widest text-ink transition-colors hover:bg-ink hover:text-paper"
                  >
                    <Globe size={13} /> Demo en vivo
                  </a>
                )}
              </div>

              <div className="mt-auto pt-4">
                <div className="font-mono text-[9px] uppercase leading-none tracking-[0.2em] text-ink-3">
                  Préstamo de ejemplar
                </div>
                <div className="mt-1.5 flex items-center gap-2 rounded-[3px] border border-line-2 bg-ink px-3 py-2">
                  <code className="min-w-0 flex-1 truncate font-mono text-[11px] leading-none text-paper">
                    <span className="text-paper/50">$</span> git clone {repo.html_url}.git
                  </code>
                  <button
                    onClick={copyClone}
                    aria-label="Copiar comando de clonación"
                    className="-my-0.5 -mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-paper/25 pointer-coarse:h-10 pointer-coarse:w-10 text-paper/80 transition-colors hover:bg-paper/10 hover:text-paper"
                  >
                    {copied ? <Check size={12} className="text-moss" /> : <Copy size={12} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* pie fijo: enlaces (móvil) y navegación, en la zona del pulgar */}
        <div className="shrink-0 border-t border-line px-4 pt-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] sm:px-5 sm:py-2">
          <div className="flex gap-2 sm:hidden">
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-accent font-mono text-[12px] font-bold uppercase leading-none tracking-[0.06em] text-card active:bg-accent-deep"
            >
              <GhIcon size={15} /> GitHub
            </a>
            {demo && (
              <a
                href={demo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md border border-ink/60 font-mono text-[12px] font-bold uppercase leading-none tracking-[0.06em] text-ink active:bg-ink active:text-paper"
              >
                <Globe size={15} /> Demo
              </a>
            )}
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 max-sm:mt-1">
            <button
              onClick={() => go(-1)}
              disabled={total < 2}
              className={cn(NAV, "justify-self-start max-sm:-ml-2")}
            >
              <ChevronLeft size={16} />
              <span className="hidden sm:inline">ficha anterior</span>
              <span className="sm:hidden">anterior</span>
            </button>
            <button
              onClick={onClose}
              className="inline-flex h-12 items-center gap-2 px-4 font-mono text-[12px] font-bold uppercase leading-none tracking-[0.06em] text-ink sm:hidden"
            >
              <X size={16} /> Cerrar
            </button>
            <span className="hidden font-mono text-[10px] leading-none tracking-[0.22em] text-ink-3 tabular-nums sm:inline">
              {index + 1} / {total}
            </span>
            <button
              onClick={() => go(1)}
              disabled={total < 2}
              className={cn(NAV, "justify-self-end max-sm:-mr-2")}
            >
              <span className="hidden sm:inline">ficha siguiente</span>
              <span className="sm:hidden">siguiente</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
