import { MaskHeading } from "@/components/motion/mask-heading";
import { Reveal } from "@/components/motion/reveal";
import type { ReactNode } from "react";

/** Interior-page masthead that sits below the fixed nav on paper. */
export function PageHeader({
  kicker,
  title,
  lead,
  align = "left",
}: {
  kicker: string;
  title: ReactNode | ReactNode[];
  lead?: string;
  align?: "left" | "center";
}) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <header
      className={`mx-auto max-w-[1500px] px-5 pb-12 pt-36 sm:px-8 sm:pb-16 sm:pt-44 ${
        align === "center" ? "text-center" : ""
      }`}
    >
      <p className="kicker mb-5 text-sage">{kicker}</p>
      <MaskHeading
        className="font-display text-ink display-lg"
        lines={lines}
      />
      {lead && (
        <Reveal delay={0.2}>
          <p
            className={`mt-7 text-lg leading-relaxed text-ink-soft ${
              align === "center" ? "mx-auto max-w-2xl" : "max-w-2xl"
            }`}
          >
            {lead}
          </p>
        </Reveal>
      )}
    </header>
  );
}
