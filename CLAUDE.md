# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Bibliohub es un catálogo estático (React 19 + Vite 7 + Tailwind 4 + framer-motion) de los repos públicos de CoipoNorte, publicado en GitHub Pages. La UI, los comentarios y los commits están en español.

## Comandos

```bash
npm run dev        # servidor en /Bibliohub/ (por `base` en vite.config.ts)
npm run build      # dist/index.html autocontenido; NO comprueba tipos
npx tsc --noEmit   # comprobación de tipos (strict, noUnusedLocals/Parameters)
npm run preview    # sirve dist/
npm run deploy     # build + publica dist/ en la rama gh-pages
```

No hay linter ni tests. `./deploy.sh` no solo despliega: reescribe `package.json` y `vite.config.ts`, hace `git add -A`, commit y push a `main`, y publica. No ejecutarlo para probar.

`vite-plugin-singlefile` incrusta JS y CSS en un único `index.html`: no hay code-splitting ni rutas, y el estado navegable va en la query string.

## Arquitectura

**Datos** (`src/lib/github.ts`, `src/data/meta.ts`). `App` arranca con la caché de `localStorage` o, si no hay, con `SNAPSHOT`; luego `fetchRepos()` la reemplaza con la API. Todo repo pasa por `enrichOne()`, que añade portada y galería: primero `REPO_META` (curado a mano), después el escaneo del README cacheado. Ese escaneo se hace al abrir la ficha y vuelve a `App` por `onEnrich`. Sin imagen, `Cover` dibuja una cubierta generativa. La API sin token permite 60 peticiones/hora: no añadir llamadas por repo en la carga.

**Estado y URL** (`src/App.tsx`, `src/lib/url.ts`). `App` contiene todo el estado; los componentes son presentacionales. Los filtros usan `replaceState`; abrir una ficha usa `pushState`, y pasar a la siguiente, `replaceState`.
- `history.state.pushed` distingue una ficha abierta desde el catálogo (cerrar = `history.back()`) de un enlace directo (cerrar = limpiar la URL). Escribir siempre con `writeUrl` para conservarlo.
- La hoja de filtros móvil añade su propia entrada al historial. Al hacer popstate con ella abierta no se lee la URL: se cierra y se reescribe con los filtros actuales. Cerrarla siempre con `closePanel`.

**Móvil y escritorio**. El corte es `sm` (640px), en CSS y en `useIsMobile()` (`src/lib/dialog.ts`); deben coincidir. En móvil, `MobileBar` y `FilterSheet` sustituyen al orden, la vista y los chips de `Controls`: un filtro nuevo hay que añadirlo en ambos sitios. `DetailModal` es hoja inferior en móvil y modal centrado en escritorio. Las acciones móviles van abajo, al alcance del pulgar, con objetivos de 44px o más; en tablets se amplían con `pointer-coarse:`.

`DetailModal` se monta sin `key` por repo a propósito: solo su cuerpo lleva `key={repo.name}`, para que cambiar de ficha no reabra el panel. Su estado propio se reinicia en efectos.

## Trampas de CSS

- Las reglas de `src/index.css` fuera de `@layer` ganan a cualquier utilidad de Tailwind. `.duotone` define todas las transiciones de la portada; un `transition-*` en ese elemento no hace nada.
- Tailwind 4 usa las propiedades `translate`, `scale` y `rotate`, no `transform`: usar `transition-[translate,...]`.
- En las tarjetas, lo que deba moverse con la elevación del hover va dentro del bloque que se traslada.
- La tira de miniaturas de `DetailModal` es más ancha que la pantalla: las columnas que la contienen necesitan `minmax(0,…)` y `min-w-0`, o la portada crece con ella. Al probar, usar un repo con galería larga (`Libreria-Online`).
