import { useEffect, useState, type RefObject } from "react";

/** Por debajo del breakpoint `sm` de Tailwind: ahí mandan las hojas inferiores. */
const MOBILE = "(max-width: 639.98px)";

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return mobile;
}

/** ¿El arrastre hacia abajo basta para cerrar la hoja? */
export const shouldDismiss = (offsetY: number, velocityY: number) =>
  offsetY > 110 || (offsetY > 20 && velocityY > 500);

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Atrapa el foco en el panel mientras está montado y lo devuelve al cerrar. */
export function useDialogFocus(panelRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const previous = document.activeElement as HTMLElement | null;
    panel.focus({ preventScroll: true });

    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const nodes = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (n) => n.offsetParent !== null
      );
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;
      const outside = !panel.contains(active) || active === panel;
      if (e.shiftKey && (outside || active === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      previous?.focus?.({ preventScroll: true });
    };
  }, [panelRef]);
}
