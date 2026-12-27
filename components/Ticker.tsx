"use client";

import { useState } from "react";
import { typeLabel, type Story } from "@/lib/news";

export default function Ticker({ stories }: { stories: Story[] }) {
  const [paused, setPaused] = useState(false);
  const run = (copy: boolean) => (
    <ul aria-hidden={copy || undefined}>
      {stories.map((s) => (
        <li key={s.id}>
          <a href={`#${s.id}`} tabIndex={copy ? -1 : undefined}><b>{typeLabel[s.type]}</b> {s.type === "offer" ? s.title.replace("Offer from ", "") : s.title}</a>
        </li>
      ))}
    </ul>
  );
  return (
    <aside className={paused ? "ticker paused" : "ticker"} aria-label="Latest news">
      <a className="ticker-label" href="#news">Latest</a>
      <div className="ticker-window">
        <div className="ticker-track" style={{ animationDuration: `${stories.reduce((n, s) => n + s.title.length + 12, 0) * 0.17}s` }}>
          {run(false)}{run(true)}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play news ticker" : "Pause news ticker"}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d={paused ? "M3 1.5v13l11-6.5z" : "M3 2h3.6v12H3zM9.4 2H13v12H9.4z"} fill="currentColor" /></svg>
      </button>
    </aside>
  );
}
