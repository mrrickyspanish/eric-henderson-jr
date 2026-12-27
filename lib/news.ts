import { film, games, offers, press } from "@/lib/athlete";

export type NewsType = "offer" | "press" | "award" | "game" | "film" | "social";
export type Story = { id: string; type: NewsType; title: string; detail: string; href: string; ticker: boolean; date: string | null };
export type Row = { id: string; type: NewsType; title: string; source: string; url: string; published_on: string | null; status: string; added_by?: string };

export const typeLabel: Record<NewsType, string> = {
  offer: "Offer", press: "Press", award: "Award", game: "Game", film: "Film", social: "Social",
};

const base = process.env.NEWS_DB_URL;
const key = process.env.NEWS_DB_KEY;
const headers = { apikey: key ?? "", "Content-Type": "application/json" };
export const newsReady = Boolean(base && key);

export async function rpc<T>(fn: string, body: object): Promise<T> {
  if (!newsReady) throw new Error("not_connected");
  const res = await fetch(`${base}/rest/v1/rpc/${fn}`, { method: "POST", headers, body: JSON.stringify(body), cache: "no-store" });
  const text = await res.text();
  if (!res.ok) throw new Error(text.includes("not_allowed") ? "not_allowed" : "failed");
  return (text ? JSON.parse(text) : null) as T;
}

// If the database is not connected or not answering, the site still shows these two stories.
const fallback: Row[] = [{
  id: "tribune", type: "press", title: "As Eric Henderson tries to ‘make a name’ for Bulls Prep, Carnell Tate gives Division I prospect hope for more",
  source: "Chicago Tribune", url: "https://www.chicagotribune.com/2026/10/08/high-school-football-chicago-bulls-prep-eric-henderson/", published_on: "2026-10-08", status: "approved",
}, {
  id: "sun-times", type: "press", title: "Bulls Prep's young defense grows up in win against Lincoln Park",
  source: press[0].outlet, url: press[0].link, published_on: "2026-09-25", status: "approved",
}];

async function approved(): Promise<Row[]> {
  if (!newsReady) return fallback;
  try {
    const res = await fetch(
      `${base}/rest/v1/ehj_news?select=id,type,title,source,url,published_on,status&status=eq.approved&order=published_on.desc.nullslast&limit=60`,
      { headers, next: { revalidate: 300, tags: ["news"] } },
    );
    return res.ok ? await res.json() : fallback;
  } catch {
    return fallback;
  }
}

export const day = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const isoOf = (d: string) => new Date(`${d}, 2026 12:00:00 UTC`).toISOString().slice(0, 10);

export async function getStories(): Promise<Story[]> {
  const top = new Set([...games].sort((a, b) => b.yards - a.yards).slice(0, 3).map((g) => g.opponent));
  const rows = await approved();
  const dated: Story[] = [
    ...rows.map((r, i) => ({
      id: `story-${r.id}`, type: r.type, title: r.title, href: r.url, ticker: i < 6, date: r.published_on,
      detail: [r.source, r.published_on && day(r.published_on)].filter(Boolean).join(", "),
    })),
    { id: "story-reel", type: "film" as const, title: film.title, href: "#film", ticker: true, date: film.posted, detail: `Hudl, ${day(film.posted)}` },
    ...games.map((g) => ({
      id: `story-${g.opponent.toLowerCase().replace(/\W+/g, "-")}`, type: "game" as const, title: `${g.yards} yards against ${g.opponent}`,
      href: "#season", ticker: top.has(g.opponent), date: isoOf(g.date),
      detail: [g.result, day(isoOf(g.date))].filter(Boolean).join(", "),
    })),
  ].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  return [
    ...offers.map((o) => ({ id: `story-offer-${o.school.toLowerCase().replace(/\W+/g, "-")}`, type: "offer" as const, title: `Offer from ${o.school}`, detail: o.detail, href: "#offers", ticker: true, date: null })),
    ...dated,
  ];
}
