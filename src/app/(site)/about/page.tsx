import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { MaskHeading } from "@/components/motion/mask-heading";
import { getSite } from "@/content/store";

export const metadata: Metadata = {
  title: "About",
  description:
    "Baha Irs is the designer, builder, and craftsman behind baa atelier. Thoughtful design, handcrafted finishes, and material-driven craftsmanship.",
};

export default async function AboutPage() {
  const site = await getSite();

  return (
    <section className="mx-auto max-w-[1500px] px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-44">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* portrait */}
        <Reveal className="lg:col-span-5">
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-paper-deep">
            <Image
              src="/about/portrait.jpg"
              alt="Baha Irs"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 40vw"
              className="object-cover"
            />
          </div>
          <p className="mt-4 text-sm uppercase tracking-[0.18em] text-ink-faint">
            {site.owner}, Founder
          </p>
        </Reveal>

        {/* bio */}
        <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
          <p className="kicker mb-6 text-sage">About the Atelier</p>
          <MaskHeading
            className="font-display text-ink display-md"
            lines={["Designer.", "Builder.", "Craftsman."]}
            stagger={0.1}
          />

          <Reveal delay={0.15}>
            <p className="mt-10 text-xl leading-relaxed text-ink-soft">
              I create spaces and experiences through thoughtful design,
              handcrafted finishes, and material-driven craftsmanship.
            </p>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              My work blends design, construction, art, and detail to produce
              environments that feel authentic, timeless, and intentionally
              made, from residential feature walls to full commercial
              environments, and the rare collectible piece in between.
            </p>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-ink/10 pt-8">
              {site.locations.map((l) => (
                <div key={l}>
                  <span className="font-display text-2xl text-ink">{l}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-3 rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-sage-deep"
              >
                Start a project &rarr;
              </Link>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-full border border-ink/25 px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                {site.instagram}
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
