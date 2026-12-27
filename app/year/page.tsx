import Image from "next/image";
import type { ReactNode } from "react";
import "./year.css";
import { cutout } from "@/lib/athlete";
import { Boom, Bulbs, Film, Marquee, Roll } from "./Years";

export const metadata = { title: "2026 motion options", robots: { index: false } };

function Section({ children }: { children: ReactNode }) {
  return (
    <section className="film">
      <div className="wrap film-stage">
        <Image src={cutout.src} width={cutout.width} height={cutout.height} alt="" sizes="65vw" className="cutout" />
        <h2><span className="year" aria-label="2026">{children}</span> <span className="what">season highlights</span></h2>
        <div className="film-front">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/board/reel.jpg" alt="Season reel" className="y-reel" />
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <main className="y-page">
      <p>A. Marquee</p><Section><Marquee /></Section>
      <p>B. Scoreboard roll</p><Section><Roll /></Section>
      <p>C. Explosion</p><Section><Boom /></Section>
      <p>D. Stadium lights</p><Section><Bulbs /></Section>
      <p>E. Game film inside</p><Section><Film /></Section>
    </main>
  );
}
