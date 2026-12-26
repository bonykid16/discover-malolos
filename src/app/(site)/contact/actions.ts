"use server";

import { z } from "zod";
import { contactSchema, submissionTopics, type ContactInput, type ContactState } from "./schema";

/** Emails a message to the site's inbox through Resend. Replying to that email answers the visitor. */
async function sendMessage({ name, email, topic, message }: ContactInput, key: string, inbox: string) {
  const sender = name.replace(/\s+/g, " ");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "User-Agent": "contact-form/1.0" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Contact form <onboarding@resend.dev>",
      to: [inbox],
      reply_to: email,
      subject: `${submissionTopics[topic]} from ${sender}`,
      text: `${message}\n\n---\nFrom: ${sender} <${email}>\nTopic: ${submissionTopics[topic]}\nSent with the contact form. Reply to this email to answer.`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Checks a contact or suggestion message on the server, then emails it. Success is reported only once Resend has accepted it. */
export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? ""),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "error", message: "Your message could not be sent.", values: raw };
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values: raw,
    };
  }

  const { RESEND_API_KEY: key, CONTACT_TO_EMAIL: inbox } = process.env;
  if (!key || !inbox) {
    return {
      status: "error",
      message: "Messages can't be delivered yet: the contact form is still being set up. Your text has been kept below; please try again later.",
      values: raw,
    };
  }

  try {
    await sendMessage(parsed.data, key, inbox);
  } catch (err) {
    console.error("A contact message could not be sent.", err);
    return { status: "error", message: "Your message could not be sent. Your text has been kept below; please try again in a few minutes.", values: raw };
  }
  return { status: "success", message: "Thank you. Your message has been sent." };
}
