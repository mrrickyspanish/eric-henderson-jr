"use client";

import { useEffect, useRef } from "react";

// Eric's hero footage playing inside the number. Plays only while it is on screen.
export default function YearFilm({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !still) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <span className="year-film" aria-hidden="true">
      <video ref={ref} src={src} muted loop playsInline preload="metadata" tabIndex={-1} />
    </span>
  );
}
