"use server";

import { cookies } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import { rpc, type Row } from "@/lib/news";
import { findNews } from "@/lib/finder";
import { linkInfo } from "@/lib/linkInfo";

const COOKIE = "ehj_news";
const code = () => cookies().get(COOKIE)?.value ?? "";
const refresh = () => { revalidateTag("news"); revalidatePath("/"); revalidatePath("/newsroom"); };
const say = (e: unknown, other: string) =>
  (e as Error).message === "not_allowed" ? "You are signed out. Reload the page and sign in again."
    : (e as Error).message === "not_connected" ? "The news database is not connected yet." : other;

export type Result = { ok: boolean; message: string };
export type Queue = { name: string; items: Row[] };

export async function loadQueue(): Promise<Queue | null> {
  if (!code()) return null;
  try { return await rpc<Queue>("ehj_news_queue", { p_key: code() }); } catch { return null; }
}

export async function signIn(_: Result | null, form: FormData): Promise<Result> {
  const entered = String(form.get("code") ?? "").trim().toLowerCase();
  try {
    await rpc("ehj_news_queue", { p_key: entered });
  } catch (e) {
    return { ok: false, message: (e as Error).message === "not_allowed" ? "That code did not match. Check it and try again." : say(e, "Sign-in is not answering. Try again in a minute.") };
  }
  cookies().set(COOKIE, entered, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/newsroom", maxAge: 60 * 60 * 24 * 60 });
  revalidatePath("/newsroom");
  return { ok: true, message: "" };
}

export async function signOut() {
  cookies().set(COOKIE, "", { path: "/newsroom", maxAge: 0 });
  revalidatePath("/newsroom");
}

export async function decide(id: string, status: "approved" | "declined", title: string): Promise<Result> {
  try {
    await rpc("ehj_news_decide", { p_key: code(), p_id: id, p_status: status, p_title: title });
    refresh();
    return { ok: true, message: status === "approved" ? "Approved. It is on the site." : "Removed." };
  } catch (e) { return { ok: false, message: say(e, "That did not save. Try again.") }; }
}

export async function readLink(url: string): Promise<Result & { title?: string; source?: string; date?: string }> {
  try {
    await rpc("ehj_news_queue", { p_key: code() });
    return { ok: true, message: "", ...(await linkInfo(url.trim())) };
  } catch (e) { return { ok: false, message: say(e, "That page would not share its headline. Type it in below.") }; }
}

export async function addStory(form: FormData): Promise<Result> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  if (!get("url").startsWith("https://")) return { ok: false, message: "The link needs to start with https://" };
  try {
    await rpc("ehj_news_add", { p_key: code(), p_type: get("type"), p_title: get("title"), p_source: get("source"), p_url: get("url"), p_date: get("date") || null });
    refresh();
    return { ok: true, message: "Added. It is on the site." };
  } catch (e) { return { ok: false, message: say(e, "That did not save. Check the headline and link, then try again.") }; }
}

export async function checkNow(): Promise<Result> {
  try {
    const n = await findNews(code());
    refresh();
    return { ok: true, message: n ? `Found ${n} new ${n === 1 ? "story" : "stories"}.` : "Nothing new right now." };
  } catch (e) { return { ok: false, message: say(e, "The news search is not answering. Try again later.") }; }
}
