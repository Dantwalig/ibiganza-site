"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONTENT } from "@/lib/content";

const t = CONTENT.gallery;

// Photo grid with a full screen viewer: Esc closes, arrow keys move, focus returns to the photo you opened.
export default function Gallery({ images, alts }) {
  const list = images.map((src, i) => ({ src, alt: alts[i] || "" })).filter((x) => x.src);
  const [open, setOpen] = useState(-1);
  const closeBtn = useRef(null);
  const opener = useRef(null);

  const move = useCallback((d) => setOpen((i) => (i < 0 ? i : (i + d + list.length) % list.length)), [list.length]);
  const close = useCallback(() => { setOpen(-1); opener.current?.focus(); }, []);

  useEffect(() => {
    if (open < 0) return;
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, [open, close, move]);

  if (!list.length) return null;
  return (
    <>
      <div className={"gal n" + Math.min(list.length, 4)}>
        {list.map((p, i) => (
          <button key={p.src + i} type="button" className="gal-item rv" aria-label={`${t.open}: ${p.alt}`}
            onClick={(e) => { opener.current = e.currentTarget; setOpen(i); }}>
            <img src={p.src} alt={p.alt} loading="lazy" />
          </button>
        ))}
      </div>
      {open >= 0 && (
        <div className="lb" role="dialog" aria-modal="true" aria-label={list[open].alt} onClick={close}>
          <button ref={closeBtn} className="lb-x" onClick={close} aria-label={t.close}>&times;</button>
          {list.length > 1 && <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label={t.prev}>&#8249;</button>}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={list[open].src} alt={list[open].alt} />
            <figcaption>{list[open].alt} ({open + 1} / {list.length})</figcaption>
          </figure>
          {list.length > 1 && <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label={t.next}>&#8250;</button>}
        </div>
      )}
    </>
  );
}
