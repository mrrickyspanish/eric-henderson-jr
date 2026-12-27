import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { findNews } from "@/lib/finder";
import { SITE_URL } from "@/lib/athlete";

export const dynamic = "force-dynamic";

// Runs once a day (vercel.json). Anything it finds waits for a yes in /newsroom.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET, key = process.env.NEWS_FINDER_KEY;
  if (!secret || !key || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const added = await findNews(key);
    const { RESEND_API_KEY, INQUIRY_FROM, NEWS_NOTIFY_TO } = process.env;
    if (added && RESEND_API_KEY && INQUIRY_FROM && NEWS_NOTIFY_TO) {
      const { error } = await new Resend(RESEND_API_KEY).emails.send({
        from: INQUIRY_FROM, to: NEWS_NOTIFY_TO.split(",").map((s) => s.trim()),
        subject: `${added} new ${added === 1 ? "story" : "stories"} about Eric to approve`, text: `Approve or decline: ${SITE_URL}/newsroom`,
      });
      if (error) console.error("News email failed:", error);
    }
    return NextResponse.json({ ok: true, added });
  } catch (err) {
    console.error("News search failed:", err);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
