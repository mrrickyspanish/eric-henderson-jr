"use client";

import { FormEvent, useEffect, useState } from "react";

const kinds = ["College coach", "Brand or NIL", "Media"] as const;

export default function ContactForm() {
  const [kind, setKind] = useState<string>(kinds[0]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  // Send stays off until the page code has loaded. Before that, a tap would reload the page and lose the message.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), kind }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error);
      setState("sent");
    } catch (err) {
      setError((err as Error).message || "Your message was not sent. Check your connection and send it again.");
      setState("error");
    }
  }

  if (state === "sent") {
    return <p className="sent" role="status">Message sent. Eric&rsquo;s family will reply by email.</p>;
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="kinds">
        <legend>I am a</legend>
        {kinds.map((k) => (
          <label key={k}>
            <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
            <span>{k}</span>
          </label>
        ))}
      </fieldset>
      <div className="two">
        <label>Your name<input name="name" required maxLength={120} autoComplete="name" /></label>
        <label>{kind === "College coach" ? "School" : kind === "Media" ? "Outlet" : "Company"}
          <input name="organization" required maxLength={160} autoComplete="organization" /></label>
        <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
        <label>Phone (optional)<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label>
      </div>
      <label>Message<textarea name="message" rows={4} required maxLength={4000} /></label>
      <input className="trap" name="fax_number" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state === "error" && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-white" disabled={!ready || state === "sending"}>
        {state === "sending" ? "Sending" : "Send message"}
      </button>
    </form>
  );
}
