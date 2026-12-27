"use client";

import { useEffect, useRef, useState } from "react";
import { canAutoplay } from "./LoopVideo";

/** Start time (s) of each shot in the two montages; the last mark is the cross-fade back to shot one. */
const MARKS = { desktop: [0, 4.5, 8.6, 12.6, 16.7], mobile: [0, 3.9, 7.2, 10.4, 12.8] };
const FILE = { desktop: "hero-wide", mobile: "hero-tall" };

type Props = { places: { desktop: string[]; mobile: string[] }; labels: { pause: string; play: string } };

/**
 * Hero montage. The server-rendered <picture> poster is the first frame, so the page paints
 * immediately and the video fades in over an identical image once it can play.
 */
export default function HeroVideo({ places, labels }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [kind, setKind] = useState<"desktop" | "mobile" | null>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [shot, setShot] = useState(0);

  useEffect(() => {
    if (!canAutoplay()) return;
    // Portrait screens get the vertical cut. Chosen once: swapping mid-play would restart the film.
    const start = () => setKind(window.matchMedia("(orientation: portrait), (max-width: 767px)").matches ? "mobile" : "desktop");
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || !kind) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !userPaused.current) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [kind]);

  if (!kind) return null;
  const marks = MARKS[kind];

  return (
    <>
      <div className="hero-bg hero-film absolute inset-[-3%] -z-30">
        <video
          ref={ref}
          src={`/video/${FILE[kind]}.mp4`}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setReady(true)}
          onTimeUpdate={(e) => {
            const s = e.currentTarget.currentTime;
            const passed = marks.filter((m) => s >= m).length;
            setShot(passed >= marks.length ? 0 : Math.max(0, passed - 1));
          }}
          className={`h-full w-full object-cover transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      {ready && (
        <div className="absolute bottom-4 left-4 z-10 flex items-center gap-4 sm:left-auto sm:right-24 md:bottom-10 lg:right-[max(28px,calc((100vw-1240px)/2+28px))]">
          <p key={shot} className="shot-label hidden text-sm font-semibold text-white/90 sm:block" aria-hidden>
            {places[kind][shot]}
          </p>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur transition-colors hover:bg-white hover:text-ink"
            aria-label={paused ? labels.play : labels.pause}
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              userPaused.current = !paused;
              if (paused) v.play().catch(() => {});
              else v.pause();
              setPaused(!paused);
            }}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
              {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
            </svg>
          </button>
        </div>
      )}
    </>
  );
}
