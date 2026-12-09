import { type PointerEvent, useRef, useState } from "react";

/** One window on a template's desktop (Desktop OS, System 1-bit, Workstation, Pastel Desk). */
export interface WinState {
  open: boolean;
  z: number;
  /** Where the user dragged it (px inside the desk); null keeps the template's default spot. */
  pos: { x: number; y: number } | null;
}

interface Drag<Id extends string> {
  id: Id;
  pointer: number;
  startX: number;
  startY: number;
  fromX: number;
  fromY: number;
  maxX: number;
  maxY: number;
  minX: number;
}

/**
 * A tiny window manager: open/close, bring to front, and drag by the title bar. Put
 * `data-win` on each window element, make the desk its offsetParent, and position windows
 * from `pos` (e.g. as --x / --y). Dragging only starts while the window is
 * `position: absolute`, so a stacked mobile layout is left alone.
 */
export function useWindows<Id extends string>(initial: Record<Id, WinState>) {
  const [wins, setWins] = useState(initial);
  const drag = useRef<Drag<Id> | null>(null);

  const raise = (id: Id) =>
    setWins((all) => {
      const top = Math.max(...Object.values<WinState>(all).map((w) => w.z));
      return all[id].z === top && all[id].open ? all : { ...all, [id]: { ...all[id], open: true, z: top + 1 } };
    });
  const close = (id: Id) => setWins((all) => ({ ...all, [id]: { ...all[id], open: false } }));
  const topZ = Math.max(...Object.values<WinState>(wins).filter((w) => w.open).map((w) => w.z));

  /** Spread on the title bar. */
  const dragHandlers = (id: Id) => ({
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (event.button !== 0 || (event.target as HTMLElement).closest("button, a")) return;
      const win = event.currentTarget.closest<HTMLElement>("[data-win]");
      const desk = win?.offsetParent as HTMLElement | null;
      if (!win || !desk || getComputedStyle(win).position !== "absolute") return;
      raise(id);
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = {
        id,
        pointer: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        fromX: win.offsetLeft,
        fromY: win.offsetTop,
        maxX: Math.max(0, desk.clientWidth - 120),
        minX: 80 - win.offsetWidth,
        maxY: Math.max(0, desk.clientHeight - 40),
      };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const d = drag.current;
      if (!d || d.pointer !== event.pointerId) return;
      const x = Math.min(d.maxX, Math.max(d.minX, d.fromX + event.clientX - d.startX));
      const y = Math.min(d.maxY, Math.max(0, d.fromY + event.clientY - d.startY));
      setWins((all) => ({ ...all, [d.id]: { ...all[d.id], pos: { x, y } } }));
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      if (drag.current?.pointer === event.pointerId) drag.current = null;
    },
    onPointerCancel() {
      drag.current = null;
    },
  });

  /** Everything a `DeskWindow` needs for one window. */
  const bind = (id: Id) => ({
    state: wins[id],
    top: wins[id].open && wins[id].z === topZ,
    onRaise: () => raise(id),
    onClose: () => close(id),
    drag: dragHandlers(id),
  });

  return { wins, topZ, raise, close, dragHandlers, bind };
}
