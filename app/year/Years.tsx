"use client";
import { useEffect, useRef } from "react";

const FULL = 2.02; // width of "2026" in em

/** Canvas that runs only while on screen, sized to the number plus padding for debris. */
function useCanvas(draw: (c: CanvasRenderingContext2D, k: Kit, t: number) => void, pad: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const host = cv.parentElement!; let raf = 0, live = false, kit: Kit | null = null, dead = false;
    const c = cv.getContext("2d")!;
    const build = () => {
      const cs = getComputedStyle(host), em = parseFloat(cs.fontSize), d = Math.min(devicePixelRatio || 1, 2), p = em * pad;
      const w = em * FULL + p * 2, h = em * 0.78 + p * 2;
      cv.width = w * d; cv.height = h * d;
      Object.assign(cv.style, { width: w + "px", height: h + "px", left: -p + "px", top: -p + "px" });
      const glyph = document.createElement("canvas"); glyph.width = cv.width; glyph.height = cv.height;
      const g = glyph.getContext("2d", { willReadFrequently: true })!;
      g.scale(d, d); g.font = `900 ${em}px ${cs.fontFamily}`; g.letterSpacing = "-0.01em"; g.textBaseline = "alphabetic"; g.fillStyle = "#ce1141"; g.fillText("2026", p, p + em * 0.735);
      const px = g.getImageData(0, 0, glyph.width, glyph.height).data;
      kit = { em, d, w, h, glyph, on: (x, y) => px[((Math.round(y * d) * glyph.width + Math.round(x * d)) << 2) + 3] > 120, items: [] };
    };
    const loop = (t: number) => { if (!live || dead) return; c.setTransform(kit!.d, 0, 0, kit!.d, 0, 0); c.clearRect(0, 0, kit!.w, kit!.h); draw(c, kit!, t / 1000); raf = requestAnimationFrame(loop); };
    let io: IntersectionObserver | undefined; let lastW = innerWidth;
    const onSize = () => { if (innerWidth !== lastW) { lastW = innerWidth; build(); } };
    document.fonts.ready.then(async () => {
      await document.fonts.load(`900 40px ${getComputedStyle(host).fontFamily}`, "2026").catch(() => {});
      if (dead) return; build();
      io = new IntersectionObserver(([e]) => { live = e.isIntersecting; cancelAnimationFrame(raf); if (live) raf = requestAnimationFrame(loop); }); io.observe(cv);
      addEventListener("resize", onSize);
    });
    return () => { dead = true; cancelAnimationFrame(raf); io?.disconnect(); removeEventListener("resize", onSize); };
  }, [draw, pad]);
  return ref;
}
type Item = { x: number; y: number; vx: number; vy: number; r: number; s: number; p: number };
type Kit = { em: number; d: number; w: number; h: number; glyph: HTMLCanvasElement; on: (x: number, y: number) => boolean; items: Item[] };

const T = 5;
function boom(c: CanvasRenderingContext2D, k: Kit, t: number) {
  const s = k.em / 19;
  if (!k.items.length) {
    const cx = k.w * 0.45, cy = k.h * 0.52;
    for (let y = 0; y < k.h; y += s) for (let x = 0; x < k.w; x += s)
      if (k.on(x + s / 2, y + s / 2) || k.on(x + 1, y + 1) || k.on(x + s - 1, y + s - 1) || k.on(x + s - 1, y + 1) || k.on(x + 1, y + s - 1)) {
        const a = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 0.9, v = k.em * (0.25 + Math.random() * 0.95);
        k.items.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (Math.random() - 0.5) * 9, s, p: Math.random() });
      }
  }
  const u = t % T;
  if (u < 1.9 || u > 4.35) {
    const q = u < 1.9 ? Math.max(0, (u - 1.55) / 0.35) : 0; // short tremor before the blast
    c.drawImage(k.glyph, Math.sin(t * 38) * q * k.em * 0.012, 0, k.w, k.h); return;
  }
  const e = u < 2.9 ? 1 - Math.pow(1 - (u - 1.9), 3) : 1 - ((x) => x * x * (3 - 2 * x))((u - 2.9) / 1.45);
  for (const i of k.items) {
    c.save(); c.translate(i.x + s / 2 + i.vx * e, i.y + s / 2 + i.vy * e + k.em * 0.12 * e * e); c.rotate(i.r * e); c.globalAlpha = 1 - e * 0.45 * i.p;
    c.drawImage(k.glyph, i.x * k.d, i.y * k.d, s * k.d, s * k.d, -s / 2, -s / 2, s + 0.4, s + 0.4); c.restore();
  }
}
function bulbs(c: CanvasRenderingContext2D, k: Kit, t: number) {
  const s = k.em / 25;
  if (!k.items.length) for (let y = s / 2; y < k.h; y += s) for (let x = s / 2; x < k.w; x += s) if (k.on(x, y)) k.items.push({ x, y, vx: 0, vy: 0, r: 0, s, p: Math.random() });
  const sweep = ((t / 3.2) % 1) * 1.7 - 0.3;
  for (const i of k.items) {
    const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (0.9 + i.p * 1.6) + i.p * 40), 5);
    const sw = Math.exp(-Math.pow(((i.x + i.y * 0.5) / k.w - sweep) / 0.09, 2)), b = Math.min(1, tw * 0.75 + sw);
    c.fillStyle = `rgb(${222 + 33 * b | 0},${20 + 222 * b | 0},${70 + 165 * b | 0})`; c.globalAlpha = 0.9 + 0.1 * b;
    c.beginPath(); c.arc(i.x, i.y, s * (0.41 + 0.1 * b), 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
export const Marquee = () => <span className="yv y-marquee"><span className="y-track">{Array.from({ length: 8 }, (_, i) => <i key={i}>2026</i>)}</span></span>;
export const Roll = () => (
  <span className="yv y-roll">{[2, 0, 2, 6].map((n, i) => <span key={i} className="y-slot"><span style={{ animationDelay: `${i * 0.16}s` }}>{Array.from({ length: 11 }, (_, j) => <i key={j}>{(n + j) % 10}</i>)}</span></span>)}</span>
);
export const Boom = () => { const r = useCanvas(boom, 0.55); return <span className="yv y-canvas"><canvas ref={r} /></span>; };
export const Bulbs = () => { const r = useCanvas(bulbs, 0.05); return <span className="yv y-canvas"><canvas ref={r} /></span>; };
export const Film = () => {
  const r = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = r.current!; v.muted = true; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }); io.observe(v); return () => io.disconnect(); }, []);
  return <span className="yv y-film"><video ref={r} src="/hero.mp4" muted loop playsInline preload="metadata" /></span>;
};
