import { rpc } from "@/lib/news";

// Eric shares his name with several coaches and players, so every search also needs his school.
const searches = ['"Eric Henderson" "Bulls Prep"', '"Eric Henderson" "Bulls College Prep"'];

const plain = (s: string) =>
  s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
const tag = (xml: string, name: string) => plain(xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? "");

// League tables and brackets mention every team, so they are not stories about him.
const listing = /\b(standings|schedules?|pairings|brackets?|predictions|scoreboard)\b/i;

export type Found = { title: string; source: string; url: string; date: string };

export function parseFeed(xml: string): Found[] {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).flatMap((item) => {
    const source = tag(item, "source"), when = new Date(tag(item, "pubDate")), url = tag(item, "link");
    const raw = tag(item, "title"), title = source && raw.endsWith(` - ${source}`) ? raw.slice(0, -source.length - 3) : raw;
    // Nothing from before he was in high school can be about him.
    if (!title || listing.test(title) || !url.startsWith("https://") || Number.isNaN(+when) || when < new Date("2024-08-01")) return [];
    return [{ title, source, url, date: when.toISOString().slice(0, 10) }];
  });
}

/** Looks for new stories and puts them in the waiting list. Returns how many were new. */
export async function findNews(editorKey: string): Promise<number> {
  const found = new Map<string, Found>();
  let answered = 0;
  for (const q of searches) {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (!res?.ok) continue;
    answered++;
    for (const f of parseFeed(await res.text())) found.set(f.title.toLowerCase(), f);
  }
  if (!answered) throw new Error("search_down");
  return found.size ? rpc<number>("ehj_news_found", { p_key: editorKey, p_items: Array.from(found.values()).slice(0, 40) }) : 0;
}
