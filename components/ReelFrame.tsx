"use client";

import { useEffect, useRef, useState } from "react";

// Season reel with a loading screen on top until the Hudl player says it is ready.
export default function ReelFrame({ src, title, jersey }: { src: string; title: string; jersey: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [mounted, setMounted] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // The player is added after we start listening, so its ready message is never missed.
  useEffect(() => {
    const lift = (ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setReady(true), ms); };
    let heard = false;
    const onMessage = (e: MessageEvent) => {
      if (heard || e.origin !== "https://www.hudl.com" || e.source !== frame.current?.contentWindow) return;
      if (e.data?.type !== "HUDL_READY") return;
      heard = true;
      lift(600); // Hudl paints its cover image just after it reports ready.
    };
    window.addEventListener("message", onMessage);
    setMounted(true);
    return () => { window.removeEventListener("message", onMessage); clearTimeout(timer.current); };
  }, []);

  // If Hudl ever stops sending that message, the screen still lifts after the page inside has loaded.
  const onLoad = () => { timer.current ??= setTimeout(() => setReady(true), 6000); };

  return (
    <div className="reel" aria-busy={!ready}>
      {mounted && (
        <iframe ref={frame} src={src} title={title} onLoad={onLoad} loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      )}
      <div className={ready ? "reel-load done" : "reel-load"} aria-hidden={ready}>
        <i aria-hidden="true" />
        <b aria-hidden="true">{jersey}</b>
        <span>Loading film</span>
      </div>
    </div>
  );
}
