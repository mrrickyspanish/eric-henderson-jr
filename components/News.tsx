"use client";

import { useEffect, useState } from "react";
import { typeLabel, type NewsType, type Story } from "@/lib/news";

const FIRST = 6;

export default function News({ stories }: { stories: Story[] }) {
  const [filter, setFilter] = useState<NewsType | "all">("all");
  const [all, setAll] = useState(false);
  const [target, setTarget] = useState("");
  const types = Array.from(new Set(stories.map((s) => s.type)));

  // A tap in the ticker always lands on its story, even if it was filtered out or folded away.
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!stories.some((s) => s.id === id)) return setTarget("");
      setFilter("all"); setAll(true); setTarget(id);
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "center" })));
    };
    go();
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, [stories]);

  const match = stories.filter((s) => filter === "all" || s.type === filter);
  const shown = all ? match : match.slice(0, FIRST);

  return (
    <>
      <div className="news-filter" role="group" aria-label="Show">
        {(["all", ...types] as const).map((t) => (
          <button key={t} type="button" aria-pressed={filter === t} onClick={() => { setFilter(t); setAll(false); }}>
            {t === "all" ? "Everything" : typeLabel[t]}
          </button>
        ))}
      </div>
      <ul className="news-list">
        {shown.map((s) => {
          const out = s.href.startsWith("http");
          return (
            <li key={s.id} id={s.id} className={target === s.id ? "hit" : undefined}>
              <a href={s.href} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="news-type">{typeLabel[s.type]}</span>
                <strong>{s.title}</strong>
                <span className="news-detail">{s.detail}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {match.length > shown.length && (
        <button type="button" className="btn btn-line" onClick={() => setAll(true)}>Show all {match.length}</button>
      )}
    </>
  );
}
