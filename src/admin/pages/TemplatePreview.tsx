import { useEffect, useRef, useState } from "react";

import { postPreviewPalette } from "../../appearance/previewMessage";
import { type PaletteId, previewHref, type TemplateId } from "../../appearance/registry";
import page from "./AppearancePage.module.css";

/** The desktop size each preview is rendered at, then scaled down to fit its card. */
const FRAME_WIDTH = 1440;
const FRAME_HEIGHT = 900;

interface TemplatePreviewProps {
  template: TemplateId;
  palette: PaletteId;
  name: string;
}

/**
 * A live, scaled-down copy of the public site in one template: a same-origin <iframe> of the
 * preview URL. Changing the palette repaints it by message, without reloading. Decorative for
 * assistive technology (the card's text describes the template) and never focusable.
 */
export function TemplatePreview({ template, palette, name }: TemplatePreviewProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const paletteRef = useRef(palette);
  const [scale, setScale] = useState(0.25);
  const [loaded, setLoaded] = useState(false);
  // The URL keeps the first palette, so palette changes never reload the frame.
  const [src] = useState(() => previewHref({ template, palette }));

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver !== "function") return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / FRAME_WIDTH));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    paletteRef.current = palette;
    postPreviewPalette(frameRef.current, palette);
  }, [palette]);

  return (
    <div ref={boxRef} className={page.preview} data-loaded={loaded || undefined}>
      <iframe
        ref={frameRef}
        src={src}
        title={`Preview of the ${name} template`}
        aria-hidden="true"
        tabIndex={-1}
        loading="lazy"
        width={FRAME_WIDTH}
        height={FRAME_HEIGHT}
        className={page.frame}
        style={{ transform: `scale(${scale})` }}
        onLoad={() => {
          // A lazy frame may load after the palette changed: catch it up.
          postPreviewPalette(frameRef.current, paletteRef.current);
          setLoaded(true);
        }}
      />
      {!loaded && (
        <span className={page.previewLoading} aria-hidden="true">
          Loading preview…
        </span>
      )}
    </div>
  );
}
