import { type CSSProperties, type PointerEvent, type ReactNode, useId } from "react";

import type { WinState } from "./useWindows";

export interface DeskWindowClasses {
  win: string;
  focus: string;
  titleBar: string;
  title: string;
  close: string;
  body: string;
}

interface DeskWindowProps {
  id: string;
  title: string;
  classes: DeskWindowClasses;
  /** Extra class for this window (its default spot and size). */
  className?: string;
  children: ReactNode;
  state: WinState;
  top: boolean;
  onRaise: () => void;
  onClose: () => void;
  drag: Record<string, (event: PointerEvent<HTMLElement>) => void>;
  /** Decoration before the title (an icon, traffic lights); aria-hidden by the caller. */
  lead?: ReactNode;
  /** Put the close box first (left), as classic desktops do. */
  closeFirst?: boolean;
  /** What the close box shows (defaults to nothing: a plain box). */
  closeMark?: ReactNode;
}

/**
 * One window on a template's desk (Desktop OS, System 1-bit, Workstation, Pastel Desk): a
 * labelled section whose title bar drags it (see `useWindows`). Click or focus raises it.
 * Its position comes from `--x`/`--y` once dragged; each template's CSS sets the default.
 */
export function DeskWindow({
  id,
  title,
  classes,
  className = "",
  children,
  state,
  top,
  onRaise,
  onClose,
  drag,
  lead,
  closeFirst = false,
  closeMark,
}: DeskWindowProps) {
  const headingId = useId();
  const style = {
    zIndex: state.z,
    ...(state.pos ? { "--x": `${state.pos.x}px`, "--y": `${state.pos.y}px` } : {}),
  } as CSSProperties;
  const close = (
    <button type="button" className={classes.close} onClick={onClose} aria-label={`Close ${title}`}>
      {closeMark && <span aria-hidden="true">{closeMark}</span>}
    </button>
  );
  return (
    <section
      data-win={id}
      className={`${classes.win} ${className} ${top ? classes.focus : ""}`}
      data-closed={!state.open || undefined}
      style={style}
      aria-labelledby={headingId}
      onPointerDownCapture={onRaise}
      onFocusCapture={onRaise}
    >
      <div className={classes.titleBar} {...drag}>
        {closeFirst && close}
        {lead}
        <h2 id={headingId} className={classes.title}>
          <span>{title}</span>
        </h2>
        {!closeFirst && close}
      </div>
      <div className={classes.body}>{children}</div>
    </section>
  );
}
