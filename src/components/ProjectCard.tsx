import { motion } from "framer-motion";
import { ArrowUpRight, Globe, Image as ImageIcon, Star } from "lucide-react";
import { Cover } from "@/components/Cover";
import { demoUrl, fmtRelative, langColor, type Repo } from "@/lib/github";

const pad = (n: number) => String(n + 1).padStart(3, "0");

export function ProjectCard({
  repo,
  index,
  onOpen,
}: {
  repo: Repo;
  index: number;
  onOpen: (repo: Repo) => void;
}) {
  const demo = demoUrl(repo);
  const year = new Date(repo.pushed_at || repo.updated_at).getFullYear();

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 11) * 0.025, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <button
        onClick={() => onOpen(repo)}
        className="group block w-full cursor-pointer text-left focus:outline-none"
        aria-label={`Abrir ficha de ${repo.name}`}
      >
        <div className="card-shadow relative overflow-hidden rounded-[3px] border border-line bg-card transition-[translate,scale,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:card-shadow-hover group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent group-active:scale-[0.985]">
          {/* lomo del libro: dentro de la ficha para que se eleve con ella */}
          <span className="absolute inset-y-0 left-0 z-10 w-[3px] origin-top scale-y-0 bg-accent transition-[scale] duration-300 ease-out group-hover:scale-y-100" />
          {/* cabecera de ficha */}
          <div className="flex items-center justify-between px-3.5 pt-2.5 pb-2 font-mono text-[10px] uppercase leading-none tracking-[0.18em] text-ink-3">
            <span>Ficha Nº {pad(index)}</span>
            <span>{year}</span>
          </div>
          <div className="perfo-line mx-3.5" />

          {/* cubierta */}
          <div className="relative mt-2.5">
            <Cover
              repo={repo}
              className="aspect-[16/10] w-full border-y border-line"
            />
            <span className="absolute right-2.5 bottom-2.5 flex gap-1.5">
              {demo && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-paper backdrop-blur-sm" title="Tiene demo en vivo">
                  <Globe size={11} strokeWidth={2.2} />
                </span>
              )}
              {repo.img && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/90 text-card backdrop-blur-sm" title="Tiene imagen">
                  <ImageIcon size={11} strokeWidth={2.2} />
                </span>
              )}
            </span>
          </div>

          {/* cuerpo */}
          <div className="px-3.5 pt-3 pb-3.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-[1.32rem] leading-[1.06] font-semibold tracking-[-0.01em] text-ink transition-colors duration-300 group-hover:text-accent-deep">
                {repo.name}
              </h3>
              <ArrowUpRight
                size={17}
                className="mt-1 shrink-0 text-ink-3 transition-[translate,color] duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
              />
            </div>
            <p className="mt-1.5 line-clamp-2 min-h-[2.4em] text-[0.82rem] leading-snug text-ink-2">
              {repo.description ?? "Registro sin descripción archivada."}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5 font-mono text-[10px] leading-none tracking-wide text-ink-3">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2 w-2 rounded-full ring-1 ring-ink/15"
                  style={{ background: langColor(repo.language) }}
                />
                <span className="uppercase">{repo.language ?? "txt"}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3">
                {repo.stargazers_count > 0 && (
                  <span className="flex items-center gap-1 text-ink-2">
                    <Star size={10} className="fill-gold text-gold" />
                    {repo.stargazers_count}
                  </span>
                )}
                <span title={repo.pushed_at}>{fmtRelative(repo.pushed_at)}</span>
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
