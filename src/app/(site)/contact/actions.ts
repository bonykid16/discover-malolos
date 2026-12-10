"use server";

import { z } from "zod";
import { contactSchema, type ContactState } from "./schema";

/**
 * Validates a contact/suggestion message on the server.
 * Storage arrives in Phase 4 (insert into the `submissions` table with the
 * anon key; RLS allows insert-only). Until then this reports honestly that
 * messages cannot be delivered yet — it never pretends to succeed.
 */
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

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!configured) {
    return {
      status: "error",
      message: "Messages can't be delivered yet — the site's database is still being set up. Your text has been kept below; please try again later.",
      values: raw,
    };
  }

  // Phase 4: insert `parsed.data` into `submissions` here and return success.
  return {
    status: "error",
    message: "Message storage is not connected yet. Please try again later.",
    values: raw,
  };
}
