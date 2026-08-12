import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isLockedOut, isSignedIn } from "@/lib/admin/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (isLockedOut()) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
        <h1 className="font-display text-3xl text-ink">Admin unavailable</h1>
        <p className="mt-4 leading-relaxed text-ink-soft">
          This deployment has no <code className="text-ink">ADMIN_PASSWORD</code> set, so
          the studio admin is switched off. Set the variable in the hosting
          environment and redeploy to enable it.
        </p>
      </main>
    );
  }

  if (await isSignedIn()) redirect("/admin");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <span
        className="text-5xl text-sage"
        style={{ fontFamily: "var(--font-script)" }}
      >
        baa
      </span>
      <h1 className="font-display mt-3 text-4xl text-ink">Studio admin</h1>
      <p className="mt-3 text-ink-soft">
        Sign in to edit the projects, collection, services, and studio details
        that the website publishes.
      </p>

      <LoginForm />
    </main>
  );
}
