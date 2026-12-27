import Image from "next/image";
import "./options.css";
import { cutout, film, hudlEmbed } from "@/lib/athlete";

export const metadata = { title: "Film section options", robots: { index: false } };

const Eric = () => (
  <Image src={cutout.src} width={cutout.width} height={cutout.height} alt={cutout.alt} sizes="700px" className="o-eric" unoptimized />
);
const Reel = () => (
  <iframe className="o-reel" src={hudlEmbed(film.id)} title="Season highlights" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
);

export default function Options() {
  return (
    <main className="o-page">
      <p className="o-tag">A. Name on the marquee</p>
      <section className="o oa"><h2><span>2026</span><span>season highlights</span></h2><Eric /><Reel /></section>
      <p className="o-tag">B. Split poster</p>
      <section className="o ob"><h2><span>2026</span><span>season</span><span>highlights</span></h2><Eric /><Reel /></section>
      <p className="o-tag">C. Close-up</p>
      <section className="o oc"><h2>2026 season highlights</h2><Eric /><Reel /></section>
      <p className="o-tag">D. Red field</p>
      <section className="o od"><h2>2026 season highlights</h2><Eric /><Reel /></section>
    </main>
  );
}
