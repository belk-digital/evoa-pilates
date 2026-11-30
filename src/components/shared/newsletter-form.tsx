"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const GENERIC_ERROR = "Something went wrong. Please try again in a moment.";

/* The footer newsletter signup. It posts the address to /api/waitlist (app/api/waitlist/route.ts), the same route the
   coming-soon page uses, which adds it to Kit. Kit records the page it was sent from, so the footer signups can be told
   apart from the waitlist ones. The hidden "website" field is a trap for bots: people never see it, a filled one is dropped. */
export function NewsletterForm() {
  const id = React.useId();
  const [email, setEmail] = React.useState("");
  const [trap, setTrap] = React.useState("");
  const [state, setState] = React.useState<"idle" | "sending" | "done" | "error">("idle");
  const [note, setNote] = React.useState("");

  const fail = (message: string) => {
    setNote(message);
    setState("error");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) {
      fail("Please check your email address.");
      return;
    }
    setState("sending");
    setNote("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, website: trap }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!res.ok || !data?.ok) {
        fail(data?.message ?? GENERIC_ERROR);
        return;
      }
      setState("done");
    } catch {
      fail(GENERIC_ERROR);
    }
  };

  if (state === "done") {
    return (
      <p role="status" className="py-3 font-sans text-[14px] font-light text-white">
        Thank you. You are on the list.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id} className="sr-only">
        Email address
      </label>
      {/* the bot trap: off screen, out of the tab order, hidden from screen readers */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
        className="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <div className="group flex items-center border-b border-white/20 py-1 transition-colors duration-300 focus-within:border-white">
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          aria-invalid={state === "error"}
          aria-describedby={`${id}-note`}
          className="w-full bg-transparent py-2 font-sans text-[14px] font-light text-white outline-none placeholder:text-white/35"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          aria-label="Subscribe"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center text-white/60 transition-all duration-200 hover:translate-x-1 hover:text-spark-bright group-hover:text-white disabled:pointer-events-none disabled:opacity-50"
        >
          <ArrowRight size={16} strokeWidth={1.5} />
        </button>
      </div>
      <p id={`${id}-note`} aria-live="polite" className="mt-2.5 font-sans text-[11.5px] font-light leading-relaxed text-white/45">
        {state === "error" ? (
          <span className="text-spark-bright">{note}</span>
        ) : (
          <>
            By subscribing you agree to receive emails from EVOA. Unsubscribe at any time.{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2 transition-colors hover:text-white">
              Privacy Policy
            </Link>
            .
          </>
        )}
      </p>
    </form>
  );
}
