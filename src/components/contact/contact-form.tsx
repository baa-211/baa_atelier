"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { sendInquiry, type ContactState } from "@/app/(site)/contact/actions";

const projectTypes = ["Commercial", "Residential", "Custom"];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-sage-deep disabled:opacity-60 sm:w-auto"
    >
      {pending ? "Sending…" : "Submit inquiry"}
      {!pending && (
        <span className="transition-transform duration-300 group-hover:translate-x-1">
          &rarr;
        </span>
      )}
    </button>
  );
}

const fieldClass =
  "w-full border-0 border-b border-ink/20 bg-transparent px-0 py-3 text-ink placeholder:text-ink-faint/70 focus:border-ink focus:outline-none focus:ring-0 transition-colors";

const labelClass = "block text-xs uppercase tracking-[0.18em] text-ink-faint mb-1";

export function ContactForm() {
  const [state, formAction] = useActionState<ContactState, FormData>(
    sendInquiry,
    null,
  );

  if (state?.ok) {
    return (
      <div className="rounded-2xl border border-sage/40 bg-paper-card p-10 text-center">
        <span
          className="text-5xl text-sage"
          style={{ fontFamily: "var(--font-script)" }}
        >
          thank you
        </span>
        <p className="mt-4 text-lg text-ink-soft">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-7">
      <h2 className="font-display text-3xl text-ink">Project Inquiries</h2>

      {/* honeypot */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        className="absolute left-[-9999px] h-0 w-0"
        aria-hidden="true"
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name
          </label>
          <input id="name" name="name" required className={fieldClass} placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className={fieldClass}
            placeholder="you@email.com"
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Phone number
          </label>
          <input id="phone" name="phone" className={fieldClass} placeholder="(000) 000-0000" />
        </div>
        <div>
          <label htmlFor="location" className={labelClass}>
            Project location
          </label>
          <input
            id="location"
            name="location"
            className={fieldClass}
            placeholder="City / area"
          />
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>Project type</legend>
        <div className="mt-2 flex flex-wrap gap-3">
          {projectTypes.map((t) => (
            <label
              key={t}
              className="group flex cursor-pointer items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-sm text-ink-soft transition-colors has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-paper"
            >
              <input type="checkbox" name="projectType" value={t} className="sr-only" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="message" className={labelClass}>
          Tell me about your project
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className={`${fieldClass} resize-none`}
          placeholder="Surfaces, finishes, timeline, anything you have in mind…"
        />
      </div>

      {state && !state.ok && (
        <p className="text-sm text-clay" role="alert">
          {state.message}
        </p>
      )}

      <SubmitButton />
    </form>
  );
}
