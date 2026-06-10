import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MaskHeading } from "@/components/motion/mask-heading";

const offers = [
  "Roman Clay",
  "Limewash",
  "Lime Plaster",
  "Feature Walls",
  "Commercial Finishes",
  "Custom Commissions",
];

export function Intro() {
  return (
    <section className="relative bg-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="kicker mb-7 text-sage">What we do</p>
            <MaskHeading
              className="font-display text-ink [font-size:clamp(1.7rem,3.4vw,3rem)] [line-height:1.15]"
              lines={[
                "baa atelier is an artisan finishing",
                "studio & creative collective.",
              ]}
              stagger={0.1}
            />
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft">
                We design and hand-apply Roman clay, limewash, and lime plaster
                finishes for feature walls, full interiors, and commercial
                environments. And we curate a rotating collection of rare art
                and objects worth living with.
              </p>
            </Reveal>
          </div>

          {/* what you can get */}
          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
            <h3 className="kicker mb-5 text-ink-faint">We offer</h3>
            <ul className="flex flex-wrap gap-2.5">
              {offers.map((o) => (
                <li
                  key={o}
                  className="rounded-full border border-ink/15 bg-paper-card px-4 py-2 text-sm text-ink-soft"
                >
                  {o}
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="group mt-8 inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.18em] text-ink"
            >
              <span className="link-underline">Tell us about your space</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
