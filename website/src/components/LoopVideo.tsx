"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

/** Autoplaying background video is skipped for reduced motion and data-saver visitors. */
export const canAutoplay = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches && !(navigator as NavigatorWithConnection).connection?.saveData;

/** Muted loop that downloads only near the viewport and plays only while visible. The poster stays underneath. */
export default function LoopVideo({ src, poster, alt, sizes, className = "" }: { src: string; poster: string; alt: string; sizes: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || !canAutoplay()) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src;
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <>
      <Image src={poster} alt={alt} fill sizes={sizes} className={`object-cover ${className}`} />
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </>
  );
}
