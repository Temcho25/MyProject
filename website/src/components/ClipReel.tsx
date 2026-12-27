"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import LoopVideo from "./LoopVideo";

export type ReelItem = { key: string; src: string; poster: string; title: string; line: string; href?: string };
type Labels = { open: string; close: string; prev: string; next: string; tour: string };

/** Horizontal strip of vertical clips; a tap opens them full screen, one after another, like stories. */
export default function ClipReel({ items, labels }: { items: ReelItem[]; labels: Labels }) {
  const strip = useRef<HTMLUListElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const current = open === null ? null : items[open];

  const go = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  const scroll = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * 0.7, behavior: "smooth" });

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
    document.body.style.overflow = open !== null ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Progress bar is written straight to the DOM so the viewer does not re-render on every frame.
  useEffect(() => {
    if (open === null) return;
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v?.duration && bar.current) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const round = "grid h-12 w-12 place-items-center rounded-full border border-white/30 text-white transition-colors hover:border-red hover:bg-red";

  return (
    <>
      <ul ref={strip} className="reel flex snap-x gap-3 overflow-x-auto pb-2 sm:gap-4">
        {items.map((c, i) => (
          <li key={c.key} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`${labels.open}: ${c.title}, ${c.line}`}
              className="group relative block aspect-[9/16] w-[62vw] max-w-[250px] overflow-hidden rounded-[var(--radius)] bg-ink-2 text-left text-white md:w-[272px] md:max-w-none"
            >
              <LoopVideo src={c.src} poster={c.poster} alt="" sizes="272px" className="scale-[1.01] transition-transform duration-[1.4s] ease-out group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-5">
                <span className="block text-sm text-white/80">{c.line}</span>
                <span className="mt-1 block font-display text-[1.65rem] leading-[1.05]">{c.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="container-x mt-6 hidden justify-end gap-3 md:flex">
        <button type="button" onClick={() => scroll(-1)} className={round} aria-label={labels.prev}>←</button>
        <button type="button" onClick={() => scroll(1)} className={round} aria-label={labels.next}>→</button>
      </div>

      <dialog
        ref={dialog}
        className="clip-viewer"
        aria-label={current?.title}
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (dy > 90 && dy > Math.abs(dx)) setOpen(null);
          else if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        }}
      >
        {current && (
          <div className="relative grid h-full w-full place-items-center overflow-hidden" onClick={(e) => e.target === e.currentTarget && setOpen(null)}>
            <Image src={current.poster} alt="" fill sizes="50vw" className="pointer-events-none scale-125 object-cover opacity-45 blur-3xl" />
            <div className="relative h-full w-full overflow-hidden bg-black sm:aspect-[9/16] sm:h-[min(92svh,1100px)] sm:w-auto sm:rounded-[var(--radius)]">
              <video
                key={current.key}
                ref={video}
                src={current.src}
                poster={current.poster}
                autoPlay
                muted
                playsInline
                onEnded={() => go(1)}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
              <div className="absolute inset-x-4 top-4 flex gap-1" aria-hidden>
                {items.map((c, i) => (
                  <span key={c.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                    {i < (open ?? 0) && <span className="block h-full bg-white" />}
                    {i === open && <span key={open} ref={bar} className="block h-full origin-left bg-white" style={{ transform: "scaleX(0)" }} />}
                  </span>
                ))}
              </div>
              {/* Tap zones for phones; larger screens use the round buttons outside the frame */}
              <button type="button" tabIndex={-1} aria-hidden onClick={() => go(-1)} className="absolute bottom-40 left-0 top-20 w-1/3 sm:hidden" />
              <button type="button" tabIndex={-1} aria-hidden onClick={() => go(1)} className="absolute bottom-40 right-0 top-20 w-2/3 sm:hidden" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-6 pb-8 pt-24 text-white">
                <p className="text-sm text-white/80">{current.line}</p>
                <p className="mt-1 font-display text-4xl leading-none">{current.title}</p>
                {current.href && (
                  <Link href={current.href} onClick={() => setOpen(null)} className="btn btn-red pointer-events-auto mt-5">{labels.tour}</Link>
                )}
              </div>
              <button type="button" onClick={() => setOpen(null)} aria-label={labels.close} className="absolute right-3 top-8 grid h-11 w-11 place-items-center rounded-full bg-black/40 text-white backdrop-blur hover:bg-red">✕</button>
            </div>
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className={`${round} absolute left-6 top-1/2 !hidden -translate-y-1/2 bg-black/30 sm:!grid`}>←</button>
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className={`${round} absolute right-6 top-1/2 !hidden -translate-y-1/2 bg-black/30 sm:!grid`}>→</button>
          </div>
        )}
      </dialog>
    </>
  );
}
