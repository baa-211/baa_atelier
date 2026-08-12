"use client";

import { useEffect } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { signIn, type ActionResult } from "@/lib/admin/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="adm-btn adm-btn-primary" disabled={pending}>
      {pending ? "Checking…" : "Sign in"}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState<ActionResult | null, FormData>(
    signIn,
    null,
  );

  // A full page load, not a client-side push: signing in changes what the
  // server will render for every admin route, so start the session from a
  // clean document.
  useEffect(() => {
    if (state?.ok) window.location.assign("/admin");
  }, [state]);

  return (
    <form action={formAction} className="mt-8">
      <label className="adm-label" htmlFor="password">
        Studio password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        autoFocus
        required
        className="adm-input"
      />

      {state && !state.ok && (
        <p role="alert" className="mt-3 text-sm text-[#8f3121]">
          {state.message}
        </p>
      )}

      <div className="mt-6">
        <SubmitButton />
      </div>
    </form>
  );
}
