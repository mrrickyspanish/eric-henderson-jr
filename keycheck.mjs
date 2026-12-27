// Temporary: reports the shape of the email key and whether Resend knows it. Never prints the key.
const raw = process.env.RESEND_API_KEY ?? "";
const k = raw.trim().replace(/^["']+|["']+$/g, "");
console.log("KEYCHECK", JSON.stringify({
  length: raw.length, cleanedLength: k.length, startsWithRe: k.startsWith("re_"),
  outerSpaces: raw !== raw.trim(), quotes: /["']/.test(raw), innerSpaces: /\s/.test(k),
  dotsOrStars: /[.*…•]/.test(k), pastedNameToo: /RESEND|=/.test(k), nonAscii: /[^\x20-\x7e]/.test(k),
}));
for (const [label, v] of [["as saved", raw], ["cleaned", k]]) {
  try {
    const r = await fetch("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${v}` } });
    const b = await r.json().catch(() => ({}));
    console.log("KEYCHECK", label, r.status, b.name ?? "ok", b.message ?? "", (b.data ?? []).map((d) => `${d.name}:${d.status}`).join(", "));
  } catch (e) { console.log("KEYCHECK", label, "could not send:", e.name); }
}
