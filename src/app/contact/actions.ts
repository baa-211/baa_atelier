"use server";

import { Resend } from "resend";
import { site } from "@/content/site";
import { recordInquiry } from "@/lib/inquiry-log";

export type ContactState = {
  ok: boolean;
  message: string;
} | null;

export async function sendInquiry(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // honeypot: bots fill hidden fields
  if (formData.get("company")) {
    return { ok: true, message: "Thank you. Your message has been sent." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const types = formData.getAll("projectType").map(String);
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !email) {
    return { ok: false, message: "Please share at least your name and email." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "That email doesn't look quite right." };
  }

  const summary = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone && `Phone: ${phone}`,
    location && `Project location: ${location}`,
    types.length && `Project type: ${types.join(", ")}`,
    message && `\nMessage:\n${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  // Captured locally for the mission control board (`npm run board`).
  const record = {
    at: new Date().toISOString(),
    name,
    email,
    phone: phone || undefined,
    location: location || undefined,
    types,
    message: message || undefined,
  };

  const apiKey = process.env.RESEND_API_KEY;

  // Graceful fallback: without a configured key, log server-side so the form
  // is fully functional in development and never blocks a visitor.
  if (!apiKey) {
    console.log("[contact] New inquiry (RESEND_API_KEY not set):\n" + summary);
    await recordInquiry({ ...record, delivered: false });
    return {
      ok: true,
      message: "Thank you. Your inquiry has been received, and Baha will be in touch shortly.",
    };
  }

  try {
    const resend = new Resend(apiKey);
    const from = process.env.CONTACT_FROM ?? "baa atelier <onboarding@resend.dev>";
    await resend.emails.send({
      from,
      to: site.email,
      replyTo: email,
      subject: `New project inquiry from ${name}`,
      text: summary,
    });
    await recordInquiry({ ...record, delivered: true });
    return {
      ok: true,
      message: "Thank you. Your inquiry has been sent, and Baha will be in touch shortly.",
    };
  } catch (err) {
    console.error("[contact] Resend error:", err);
    await recordInquiry({ ...record, delivered: false });
    return {
      ok: false,
      message: `Something went wrong sending your message. Please email ${site.email} directly.`,
    };
  }
}
