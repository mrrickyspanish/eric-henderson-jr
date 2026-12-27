import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const privateIp = (ip: string) =>
  /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip) || /^(::|f[cd]|fe[89ab])/i.test(ip);

async function safe(u: string) {
  const url = new URL(u);
  if (url.protocol !== "https:" || url.port || isIP(url.hostname) || !url.hostname.includes(".")) throw new Error("bad_link");
  if ((await lookup(url.hostname, { all: true })).some((a) => privateIp(a.address))) throw new Error("bad_link");
  return url;
}
const text = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;|&apos;|&rsquo;|&#8217;/g, "'").replace(/\s+/g, " ").trim();

/** Reads the headline, outlet and date from a story link so nobody has to type them. */
export async function linkInfo(link: string) {
  let url = await safe(link);
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(7000), headers: { "User-Agent": "Mozilla/5.0 (compatible; EricHendersonSite/1.0)" } });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) { url = await safe(new URL(next, url).href); continue; }
    if (!res.ok) throw new Error("unreadable");
    const html = (await res.text()).slice(0, 600_000);
    const meta = (n: string) => {
      const t = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*>`, "i"))?.[0];
      return text(t?.match(/content="([^"]*)"|content='([^']*)'/i)?.slice(1).find(Boolean));
    };
    const date = (meta("article:published_time") || html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1] || "").slice(0, 10);
    return {
      title: meta("og:title") || text(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]),
      source: meta("og:site_name") || url.hostname.replace(/^www\./, ""),
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
    };
  }
  throw new Error("unreadable");
}
