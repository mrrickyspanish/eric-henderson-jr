"use client";

import { useEffect, useRef, useState } from "react";

export default function HeroVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // Autoplay only for people who have not asked for reduced motion.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
  }, []);

  return (
    <>
      <div className="hero-video">
        <video ref={ref} src={src} poster={poster} muted loop playsInline preload="auto" aria-hidden="true"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      </div>
      <button type="button" className="hero-toggle"
        onClick={() => (playing ? ref.current?.pause() : ref.current?.play().catch(() => {}))}>
        {playing ? "Pause video" : "Play video"}
      </button>
    </>
  );
}
