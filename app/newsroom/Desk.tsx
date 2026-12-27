"use client";

import { useRef, useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { day, typeLabel, type Row } from "@/lib/news";
import { addStory, checkNow, decide, readLink, signIn, signOut, type Queue, type Result } from "./actions";

function SignInButton() {
  const { pending } = useFormStatus();
  return <button className="btn btn-red" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>;
}

export function SignIn() {
  const [state, action] = useFormState(signIn, null);
  return (
    <form action={action} className="desk-form">
      <label>Your code<input name="code" type="password" required autoComplete="current-password" autoCapitalize="none" /></label>
      {state && !state.ok && <p className="desk-bad" role="alert">{state.message}</p>}
      <SignInButton />
    </form>
  );
}

const meta = (r: Row) => [typeLabel[r.type], r.source, r.published_on && day(r.published_on)].filter(Boolean).join(", ");

export function Desk({ name, items }: Queue) {
  const [busy, start] = useTransition();
  const [note, setNote] = useState<Result | null>(null);
  const run = (job: () => Promise<Result>, done?: () => void) =>
    start(async () => { const r = await job(); setNote(r); if (r.ok) done?.(); });
  const waiting = items.filter((i) => i.status === "pending"), live = items.filter((i) => i.status === "approved");

  return (
    <div aria-busy={busy}>
      <p>Signed in as {name}. <button type="button" className="desk-link" onClick={() => start(() => signOut())}>Sign out</button></p>
      <p className={note?.ok ? "desk-note" : "desk-note desk-bad"} role="status">{busy ? "Working" : note?.message}</p>

      <section>
        <h2>{waiting.length ? `${waiting.length} waiting for a yes` : "Nothing waiting"}</h2>
        {waiting.map((r) => <Waiting key={r.id} row={r} busy={busy} run={run} />)}
        <button type="button" className="btn desk-line" disabled={busy} onClick={() => run(checkNow)}>Check for news now</button>
      </section>

      <Add busy={busy} run={run} />

      <section>
        <h2>On the site</h2>
        <ul className="desk-live">
          {live.map((r) => (
            <li key={r.id}>
              <div><a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a><span>{meta(r)}</span></div>
              <button type="button" className="desk-link" disabled={busy} onClick={() => run(() => decide(r.id, "declined", ""))}>Remove</button>
            </li>
          ))}
        </ul>
        <p>Offers, games and the season reel come from the site itself.</p>
      </section>
    </div>
  );
}

type Run = (job: () => Promise<Result>, done?: () => void) => void;

function Waiting({ row, busy, run }: { row: Row; busy: boolean; run: Run }) {
  const [title, setTitle] = useState(row.title);
  return (
    <article className="desk-card">
      <label>Headline<textarea rows={2} value={title} maxLength={220} onChange={(e) => setTitle(e.target.value)} /></label>
      <p>{meta(row)}. <a href={row.url} target="_blank" rel="noopener noreferrer">Read it first</a></p>
      <div className="desk-row">
        <button type="button" className="btn btn-red" disabled={busy} onClick={() => run(() => decide(row.id, "approved", title))}>Approve</button>
        <button type="button" className="btn desk-line" disabled={busy} onClick={() => run(() => decide(row.id, "declined", ""))}>Not Eric</button>
      </div>
    </article>
  );
}

function Add({ busy, run }: { busy: boolean; run: Run }) {
  const form = useRef<HTMLFormElement>(null);
  const fill = () => {
    const f = form.current!, field = (n: string) => f.elements.namedItem(n) as HTMLInputElement;
    if (!field("url").reportValidity()) return;
    run(async () => {
      const r = await readLink(field("url").value);
      if (r.ok) { field("title").value = r.title ?? ""; field("source").value = r.source ?? ""; field("date").value = r.date ?? ""; }
      return { ok: r.ok, message: r.ok ? "Check the headline, then add it." : r.message };
    });
  };
  return (
    <section>
      <h2>Add a story</h2>
      <form ref={form} className="desk-form" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; run(() => addStory(new FormData(f)), () => f.reset()); }}>
        <label>Link<input name="url" type="url" required placeholder="https://" /></label>
        <button type="button" className="btn desk-line" disabled={busy} onClick={fill}>Fill in from link</button>
        <label>Headline<input name="title" required minLength={3} maxLength={220} /></label>
        <label>Source<input name="source" required maxLength={80} /></label>
        <div className="desk-row">
          <label>Kind<select name="type" defaultValue="press"><option value="press">Press</option><option value="award">Award</option><option value="film">Film</option><option value="social">Social post</option></select></label>
          <label>Date<input name="date" type="date" /></label>
        </div>
        <button className="btn btn-red" disabled={busy}>Add story</button>
      </form>
    </section>
  );
}
