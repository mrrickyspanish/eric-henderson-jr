import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

// Creative Eye gets a copy of every message, whoever else is on the list.
const ALWAYS_COPY = "contact@creativeeyestudios.com";

const KINDS = ["College coach", "Brand or NIL", "Media"];
const clean = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ");

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, error: "Nothing was submitted." }, { status: 400 });

  // Honeypot: real people never see this field.
  if (clean(body.fax_number, 10)) return NextResponse.json({ ok: true });

  const kind = KINDS.includes(body.kind) ? body.kind : "Other";
  const name = oneLine(clean(body.name, 120));
  const organization = oneLine(clean(body.organization, 160));
  const email = clean(body.email, 200);
  const phone = oneLine(clean(body.phone, 40));
  const message = clean(body.message, 4000);

  if (!name || !organization || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Fill in your name, organization, a valid email and a message." }, { status: 400 });
  }

  // INQUIRY_TO: comma-separated family inboxes. INQUIRY_FROM: sender on a domain verified in Resend.
  const family = (process.env.INQUIRY_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  const to = family.length ? family : [ALWAYS_COPY];
  const cc = family.length ? [ALWAYS_COPY] : undefined;
  const from = process.env.INQUIRY_FROM;
  const key = process.env.RESEND_API_KEY;
  const failed = () =>
    NextResponse.json({ ok: false, error: "Your message was not sent. Try again in a few minutes." }, { status: 502 });

  if (!from || !key) {
    console.error("Inquiry email is not configured: set INQUIRY_FROM and RESEND_API_KEY.");
    return failed();
  }

  try {
    const { error } = await new Resend(key).emails.send({
      from,
      to,
      cc,
      replyTo: email,
      subject: `${kind}: ${organization} (${name}) about Eric Henderson Jr.`,
      text: [
        `Type: ${kind}`, `Name: ${name}`, `Organization: ${organization}`,
        `Email: ${email}`, `Phone: ${phone || "not given"}`, "", message,
      ].join("\n"),
    });
    if (error) {
      console.error("Resend rejected the inquiry:", error);
      return failed();
    }
  } catch (err) {
    console.error("Inquiry send failed:", err);
    return failed();
  }
  return NextResponse.json({ ok: true });
}
