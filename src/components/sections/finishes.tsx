import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { getServices } from "@/content/store";

export async function Finishes() {
  const { finishes } = await getServices();

  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-24">
        <Reveal>
          <p className="kicker mb-3 text-sage">The materials</p>
          <h2 className="font-display max-w-2xl text-ink [font-size:clamp(1.6rem,3vw,2.5rem)] [line-height:1.15]">
            Finishes we work in
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {finishes.map((f, i) => (
            <Reveal key={f.name} delay={(i % 4) * 0.06}>
              <figure className="group">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-paper-deep">
                  <Image
                    src={f.image}
                    alt={f.name}
                    fill
                    sizes="(max-width: 1024px) 45vw, 22vw"
                    className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                  />
                </div>
                <figcaption className="mt-4">
                  <span className="font-display text-xl text-ink">{f.name}</span>
                  <span className="mt-0.5 block text-sm text-ink-faint">
                    {f.note}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
