"use client";

import { useState } from "react";
import { games, hudlEmbed } from "@/lib/athlete";

const FIELD = 250; // yards across the chart

export default function SeasonChart() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="chart">
      <div className="chart-head" aria-hidden="true">
        <span /><div className="scale"><i style={{ left: "40%" }}>100 yards</i><i style={{ left: "80%" }}>200</i></div>
      </div>
      <ul aria-label="Rushing yards by game, 2026">
        {games.map((g) => {
          const isOpen = open === g.date;
          const panel = `film-${g.film}`;
          const style = { width: `${(g.yards / FIELD) * 100}%` };
          const yards = <b>{g.yards}<span className="sr"> yards</span></b>;
          return (
            <li key={g.date}>
              <div className="row">
                <div className="who">
                  <strong>{g.opponent}</strong>
                  <span>{g.date}, {g.carries} carries</span>
                </div>
                <div className="lane">
                  {g.film ? (
                    <button type="button" className="run playable" style={style} aria-expanded={isOpen}
                      aria-controls={panel} onClick={() => setOpen(isOpen ? null : g.date)}>
                      <span className="watch">
                        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                          <path d={isOpen ? "M3 3l10 10M13 3L3 13" : "M3 1.5v13l11-6.5z"} fill={isOpen ? "none" : "currentColor"}
                            stroke={isOpen ? "currentColor" : "none"} strokeWidth="2.5" />
                        </svg>
                        {isOpen ? "Close" : "Watch"}<span className="sr"> {g.opponent} film</span>
                      </span>
                      {yards}
                    </button>
                  ) : (
                    <div className={g.yards >= 100 ? "run" : "run short"} style={style}>{yards}</div>
                  )}
                </div>
              </div>
              {g.film && isOpen && (
                <div className="mini" id={panel}>
                  <iframe src={hudlEmbed(g.film)} title={`Eric Henderson Jr. highlights against ${g.opponent}`}
                    allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
