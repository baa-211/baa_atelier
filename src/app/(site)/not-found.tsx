import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
      <p className="kicker text-sage">Lost the thread</p>
      <h1 className="font-display mt-5 text-[clamp(3rem,12vw,9rem)] leading-none text-ink">
        404
      </h1>
      <p className="mt-6 max-w-md text-lg text-ink-soft">
        This surface hasn&apos;t been finished yet. Let&apos;s get you back to
        something textured.
      </p>
      <Link
        href="/"
        className="mt-9 inline-flex items-center gap-3 rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-sage-deep"
      >
        Return home &rarr;
      </Link>
    </section>
  );
}
