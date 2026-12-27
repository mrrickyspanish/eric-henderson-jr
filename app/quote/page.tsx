import Image from "next/image";
import "./quote.css";
import { portrait, press } from "@/lib/athlete";

export const metadata = { title: "Quote size options", robots: { index: false } };

const versions = [
  { id: "A", name: "Caption" },
  { id: "B", name: "Medium" },
  { id: "C", name: "Current size" },
  { id: "D", name: "Large" },
  { id: "E", name: "Poster" },
];

export default function Page() {
  return (
    <main className="q-page">
      {versions.map((v) => (
        <div key={v.id}>
          <p className="q-tag">{v.id}. {v.name}</p>
          <section className={`q q-${v.id.toLowerCase()}`}>
            <Image src={portrait.src} width={portrait.width} height={portrait.height} alt="" sizes="640px" className="q-photo" />
            <blockquote>
              <p>&ldquo;{press[0].quote.replace("I have", "I\u00a0have")}&rdquo;</p>
              <footer>
                Eric to the {press[0].outlet}, {press[0].date}.{" "}
                <a href={press[0].link} target="_blank" rel="noopener noreferrer">{press[0].linkText}</a>
              </footer>
            </blockquote>
          </section>
        </div>
      ))}
    </main>
  );
}
