import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MaskHeading } from "@/components/motion/mask-heading";
import { getSite } from "@/content/store";

/**
 * Strong, repeatable conversion band that drops between content sections to keep
 * a clear path to "Start a project" in front of the visitor.
 */
export async function CtaBand({
  kicker = "Let's work together",
  titleLines,
  body,
  primary = { label: "Start a project", href: "/contact" },
  secondary,
  variant = "ink",
}: {
  kicker?: string;
  titleLines: React.ReactNode[];
  body?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  variant?: "ink" | "sage" | "paper";
}) {
  const site = await getSite();

  const styles = {
    ink: { bg: "bg-ink", text: "text-paper", sub: "text-paper/70", kick: "text-sage-soft" },
    sage: { bg: "bg-sage-deep", text: "text-paper", sub: "text-paper/75", kick: "text-sage-soft" },
    paper: { bg: "bg-paper-deep", text: "text-ink", sub: "text-ink-soft", kick: "text-sage" },
  }[variant];

  return (
    <section className={`${styles.bg}`}>
      <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className={`kicker mb-5 ${styles.kick}`}>{kicker}</p>
            <MaskHeading
              className={`font-display display-md ${styles.text}`}
              lines={titleLines}
            />
            {body && (
              <Reveal delay={0.15}>
                <p className={`mt-6 max-w-xl text-lg leading-relaxed ${styles.sub}`}>
                  {body}
                </p>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.2} className="shrink-0">
            <div className="flex flex-col items-start gap-4">
              <div className="flex flex-wrap gap-3">
                <Link
                  href={primary.href}
                  className={`group inline-flex items-center gap-3 rounded-full px-8 py-4 text-sm font-medium uppercase tracking-[0.18em] transition-colors ${
                    variant === "paper"
                      ? "bg-ink text-paper hover:bg-sage-deep"
                      : "bg-paper text-ink hover:bg-sage hover:text-paper"
                  }`}
                >
                  {primary.label}
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </Link>
                {secondary && (
                  <Link
                    href={secondary.href}
                    className={`inline-flex items-center rounded-full border px-8 py-4 text-sm font-medium uppercase tracking-[0.18em] transition-colors ${
                      variant === "paper"
                        ? "border-ink/25 text-ink hover:bg-ink hover:text-paper"
                        : "border-paper/40 text-paper hover:bg-paper/10"
                    }`}
                  >
                    {secondary.label}
                  </Link>
                )}
              </div>
              <a
                href={site.phoneHref}
                className={`text-sm ${styles.sub} link-underline`}
              >
                Or call {site.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
