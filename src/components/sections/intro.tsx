import { Reveal } from "@/components/motion/reveal";
import { MaskHeading } from "@/components/motion/mask-heading";
import { site } from "@/content/site";

const services = [
  "Roman Clay",
  "Limewash",
  "Lime & Venetian Plaster",
  "Marmorino Tintoretto",
  "Accent & Feature Walls",
  "Custom Commissioned Pieces",
  "Commercial Applications",
  "Art & Furniture Curation",
];

export function Intro() {
  return (
    <section id="services" className="relative scroll-mt-24 bg-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8 sm:py-36">
        {/* big statement */}
        <div className="max-w-5xl">
          <p className="kicker mb-7 text-sage">The Atelier</p>
          <MaskHeading
            className="font-display text-ink [font-size:clamp(1.7rem,3.4vw,3.1rem)] [line-height:1.12]"
            lines={[
              "Each space is approached as a layered",
              "composition — shaped by light, movement,",
              "and the human touch.",
            ]}
            stagger={0.1}
          />
        </div>

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 lg:col-start-1" delay={0.05}>
            <p className="max-w-xl text-lg leading-relaxed text-ink-soft">
              {site.intro}
            </p>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              From residential feature walls to full commercial environments —
              and the occasional rare, collectible find — every project is a
              study in material, depth, and finish.
            </p>
          </Reveal>

          <div className="lg:col-span-5 lg:col-start-8">
            <h3 className="kicker mb-6 text-ink-faint">Craft & Services</h3>
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {services.map((s, i) => (
                <Reveal as="li" key={s} delay={i * 0.04}>
                  <div className="flex items-baseline justify-between gap-4 py-3.5">
                    <span className="font-display text-xl text-ink sm:text-2xl">
                      {s}
                    </span>
                    <span className="text-xs tabular-nums text-ink-faint">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
