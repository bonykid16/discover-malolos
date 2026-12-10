import { z } from "zod";

export const submissionTopics = {
  general: "General message",
  "suggest-place": "Suggest a place",
  "suggest-business": "Suggest a business",
  "suggest-event": "Tell us about an event",
  correction: "Report a correction",
} as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Name is too long."),
  email: z.email("Please enter a valid email address.").trim().max(200),
  topic: z.enum(Object.keys(submissionTopics) as [keyof typeof submissionTopics, ...(keyof typeof submissionTopics)[]], {
    error: "Please choose a topic.",
  }),
  message: z.string().trim().min(10, "Please write at least 10 characters.").max(4000, "Message is too long (4,000 characters max)."),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<keyof ContactInput, string[]>>;
  values?: Partial<Record<keyof ContactInput, string>>;
};
