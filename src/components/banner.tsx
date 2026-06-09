import Link from "next/link";
import { ParallaxImage } from "@/components/motion/parallax-image";
import { MaskHeading } from "@/components/motion/mask-heading";
import { Reveal } from "@/components/motion/reveal";
import type { ReactNode } from "react";

/**
 * Full-bleed cinematic banner: parallax image, masked serif headline, optional
 * subline and CTA. The home page's connective tissue between sections.
 */
export function Banner({
  image,
  alt,
  kicker,
  titleLines,
  subline,
  cta,
  height = "tall",
  align = "center",
}: {
  image: string;
  alt: string;
  kicker?: string;
  titleLines: ReactNode[];
  subline?: string;
  cta?: { label: string; href: string };
  height?: "tall" | "medium";
  align?: "center" | "left";
}) {
  return (
    <section
      className={`relative flex w-full items-center overflow-hidden ${
        height === "tall" ? "min-h-[88vh]" : "min-h-[60vh]"
      } ${align === "center" ? "justify-center text-center" : "justify-start"}`}
    >
      <ParallaxImage
        src={image}
        alt={alt}
        className="absolute inset-0 h-full w-full"
        sizes="100vw"
        amount={12}
      />
      <div className="absolute inset-0 bg-ink/35" />
      <div
        className={`relative z-10 mx-auto w-full max-w-[1400px] px-6 sm:px-10 ${
          align === "left" ? "py-28" : ""
        }`}
      >
        {kicker && (
          <Reveal>
            <p className="kicker mb-4 text-paper/80">{kicker}</p>
          </Reveal>
        )}
        <MaskHeading
          className="font-display text-paper display-lg"
          lines={titleLines}
        />
        {subline && (
          <Reveal delay={0.2}>
            <p
              className={`mt-7 text-base text-paper/85 sm:text-lg ${
                align === "center" ? "mx-auto max-w-xl" : "max-w-xl"
              }`}
            >
              {subline}
            </p>
          </Reveal>
        )}
        {cta && (
          <Reveal delay={0.3}>
            <Link
              href={cta.href}
              className="group mt-9 inline-flex items-center gap-3 rounded-full border border-paper/40 px-7 py-3.5 text-sm uppercase tracking-[0.2em] text-paper backdrop-blur-sm transition-colors hover:bg-paper hover:text-ink"
            >
              {cta.label}
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
