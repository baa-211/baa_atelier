import Link from "next/link";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/section-label";
import { getServices } from "@/content/store";

export async function Services() {
  const { offerings } = await getServices();

  return (
    <section id="services" className="scroll-mt-24 bg-paper-deep">
      <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mb-14 max-w-2xl">
          <SectionLabel kicker="Services" title="What we make for you" />
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              From a single accent wall to a full commercial build-out, every
              surface is designed, color-matched, and hand-troweled by the
              atelier.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {offerings.map((o, i) => (
            <Reveal key={o.title} delay={(i % 2) * 0.08}>
              <div className="group flex h-full flex-col overflow-hidden rounded-2xl bg-paper-card ring-1 ring-ink/5">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={o.image}
                    alt={o.title}
                    fill
                    sizes="(max-width: 768px) 90vw, 45vw"
                    className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/30 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-7 sm:p-8">
                  <h3 className="font-display text-2xl text-ink sm:text-3xl">
                    {o.title}
                  </h3>
                  <p className="mt-3 text-ink-soft">{o.blurb}</p>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {o.points.map((p) => (
                      <li
                        key={p}
                        className="rounded-full bg-paper px-3 py-1 text-xs uppercase tracking-[0.12em] text-ink-faint"
                      >
                        {p}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={o.cta.href}
                    className="group/cta mt-7 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.16em] text-ink"
                  >
                    <span className="link-underline">{o.cta.label}</span>
                    <span className="transition-transform duration-300 group-hover/cta:translate-x-1">
                      &rarr;
                    </span>
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
