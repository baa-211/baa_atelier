import { Reveal } from "@/components/motion/reveal";
import { SectionLabel } from "@/components/section-label";
import { getServices } from "@/content/store";

export async function Process() {
  const { processSteps } = await getServices();

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-24 sm:px-8 sm:py-32">
        <div className="mb-14 max-w-2xl">
          <SectionLabel kicker="How we work" title="From idea to finish" />
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              A clear, collaborative process, so you know exactly what to
              expect, from the first conversation to the final sealed surface.
            </p>
          </Reveal>
        </div>

        <ol className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((s, i) => (
            <Reveal as="li" key={s.step} delay={i * 0.08}>
              <div className="border-t border-ink/15 pt-6">
                <span className="font-display text-5xl text-sage/60">{s.step}</span>
                <h3 className="font-display mt-4 text-2xl text-ink">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
