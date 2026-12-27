"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { canAutoplay } from "./LoopVideo";
import { ArrowRight } from "./Icons";

export type City = { key: string; name: string; text: string; video: string; poster: string; href: string; cta: string; position: string };

/** Full-bleed stage: one night film at a time, the city names below switch it. Films follow each other while visible. */
export default function CityNights({ cities, title }: { cities: City[]; title: string }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const city = cities[active];

  useEffect(() => {
    if (!root.current || !canAutoplay()) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (visible) {
      if (!v.src) v.src = city.video;
      v.play().catch(() => {});
    } else v.pause();
  }, [visible, city.video]);

  const show = (i: number) => {
    if (i === active) return;
    setPlaying(false);
    setActive(i);
  };

  return (
    <section ref={root} className="relative isolate flex min-h-[640px] flex-col justify-between overflow-hidden bg-ink text-white md:min-h-[min(92svh,900px)]" aria-labelledby="city-nights">
      <div className="absolute inset-0 -z-20">
        {cities.map((c, i) => (
          <Image key={c.key} src={c.poster} alt="" fill sizes="(orientation: portrait) 180vw, 100vw" quality={80} className={`object-cover transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`} style={{ objectPosition: c.position }} />
        ))}
        <video
          key={city.key}
          ref={video}
          muted
          playsInline
          preload="none"
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
          }}
          onEnded={() => show((active + 1) % cities.length)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: city.position }}
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/0.65),transparent_36%,rgb(0_0_0/0.62)_62%,rgb(0_0_0/0.92))] md:bg-[radial-gradient(75%_75%_at_8%_88%,rgb(0_0_0/0.8),transparent),linear-gradient(180deg,rgb(0_0_0/0.6),transparent_38%,transparent_50%,rgb(0_0_0/0.88))]" />

      <h2 id="city-nights" className="container-x reveal pt-16 font-display display-lg md:pt-24">{title}</h2>

      <div className="container-x pb-8 md:pb-12">
        <div key={city.key} className="city-copy max-w-xl" aria-live="polite">
          <p className="text-lg leading-relaxed text-white/90">{city.text}</p>
          <Link href={city.href} className="btn btn-glass mt-5">{city.cta} <ArrowRight /></Link>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-3 md:gap-8">
          {cities.map((c, i) => (
            <button key={c.key} type="button" aria-pressed={i === active} onClick={() => show(i)} className={`group pb-1 text-left transition-colors ${i === active ? "text-white" : "text-white/65 hover:text-white"}`}>
              <span className="block h-[3px] overflow-hidden rounded-full bg-white/25">
                {i === active && <span ref={bar} className="block h-full origin-left bg-red" style={{ transform: "scaleX(0)" }} />}
              </span>
              <span className="mt-4 block font-display text-[clamp(1.15rem,5vw,3.4rem)] leading-none">{c.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
