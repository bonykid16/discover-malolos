"use client";

import { useActionState, useId } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { submitContact } from "./actions";
import { submissionTopics, type ContactState } from "./schema";

const initialState: ContactState = { status: "idle", message: "" };

const field =
  "mt-1.5 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-charcoal placeholder:text-muted/70 focus:border-teal focus:outline-none aria-[invalid=true]:border-red-600";

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initialState);
  const id = useId();
  const v = state.values ?? {};
  const err = state.fieldErrors ?? {};

  function errorFor(name: keyof NonNullable<ContactState["fieldErrors"]>) {
    const msg = err[name]?.[0];
    return msg ? (
      <p id={`${id}-${name}-error`} className="mt-1.5 text-xs text-red-700">
        {msg}
      </p>
    ) : null;
  }
  const described = (name: keyof NonNullable<ContactState["fieldErrors"]>) => (err[name] ? `${id}-${name}-error` : undefined);

  return (
    <form action={action} noValidate className="space-y-5">
      {state.status !== "idle" ? (
        <div
          role={state.status === "error" ? "alert" : "status"}
          className={`flex gap-3 rounded-xl p-4 text-sm ${state.status === "success" ? "bg-teal/10 text-teal" : "bg-red-50 text-red-800"}`}
        >
          {state.status === "success" ? <CheckCircle2 aria-hidden className="size-5 shrink-0" /> : <AlertCircle aria-hidden className="size-5 shrink-0" />}
          <p>{state.message}</p>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="text-sm font-medium text-charcoal">
            Name
          </label>
          <input id={`${id}-name`} name="name" autoComplete="name" required defaultValue={v.name} aria-invalid={!!err.name} aria-describedby={described("name")} className={`${field} border-line`} />
          {errorFor("name")}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="text-sm font-medium text-charcoal">
            Email
          </label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required defaultValue={v.email} aria-invalid={!!err.email} aria-describedby={described("email")} className={`${field} border-line`} />
          {errorFor("email")}
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-topic`} className="text-sm font-medium text-charcoal">
          Topic
        </label>
        <select
          id={`${id}-topic`}
          name="topic"
          defaultValue={v.topic ?? "general"}
          aria-invalid={!!err.topic}
          aria-describedby={described("topic")}
          className={`${field} border-line`}
        >
          {Object.entries(submissionTopics).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errorFor("topic")}
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="text-sm font-medium text-charcoal">
          Message
        </label>
        <textarea id={`${id}-message`} name="message" rows={6} required maxLength={4000} defaultValue={v.message} aria-invalid={!!err.message} aria-describedby={described("message")} className={`${field} border-line`} />
        {errorFor("message")}
      </div>

      {/* Honeypot for bots — hidden from people and assistive tech. */}
      <div aria-hidden className="hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <p className="text-xs text-muted">
        We use your details only to reply to this message. See our{" "}
        <a href="/privacy" className="text-teal underline underline-offset-4">
          privacy notice
        </a>
        .
      </p>

      <button type="submit" disabled={pending} className={`${buttonClass("teal")} disabled:opacity-60`}>
        <Send aria-hidden className="size-4" />
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
