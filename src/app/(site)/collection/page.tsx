import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/cta-band";
import { getCollection } from "@/content/store";

export const metadata: Metadata = {
  title: "Collection",
  description:
    "Rare finds, collectible pieces, and curated objects. Art, furniture, lighting, and vessels offered by baa atelier.",
};

export default async function CollectionPage() {
  const collection = await getCollection();

  return (
    <>
      <PageHeader
        kicker="The Collection"
        title={[
          <span key="1">
            Art <span className="italic font-normal">&amp;</span> Objects
          </span>,
        ]}
        lead="A rotating selection of rare finds and collectible pieces: art, furniture, lighting, and vessels, all available to acquire. Each piece can be shipped or picked up; tap any item to inquire."
      />

      <section className="mx-auto max-w-[1500px] px-5 pb-28 sm:px-8 sm:pb-36">
        <div className="grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {collection.map((piece, i) => (
            <Reveal key={piece.slug} delay={(i % 3) * 0.08}>
              <Link href={`/collection/${piece.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
                  <Image
                    src={piece.cover}
                    alt={piece.title}
                    fill
                    sizes="(max-width: 768px) 90vw, 30vw"
                    className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl text-ink">{piece.title}</h3>
                    {piece.designer && (
                      <p className="mt-1 text-sm text-ink-soft">by {piece.designer}</p>
                    )}
                  </div>
                  {piece.price && (
                    <span className="shrink-0 text-sm text-sage">{piece.price}</span>
                  )}
                </div>
                <p className="mt-1 text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint">
                  {piece.category}
                </p>
              </Link>
            </Reveal>
          ))}

          {/* "more coming" placeholder tile */}
          <Reveal delay={0.16}>
            <div className="flex aspect-[4/5] flex-col items-center justify-center border border-dashed border-ink/20 bg-paper-card px-6 text-center">
              <span
                className="text-4xl text-sage"
                style={{ fontFamily: "var(--font-script)" }}
              >
                soon
              </span>
              <p className="mt-3 text-sm text-ink-soft">
                New findings are added regularly. Follow along for the latest.
              </p>
              <Link
                href="https://www.instagram.com/atelier.baa"
                target="_blank"
                rel="noreferrer"
                className="mt-4 text-xs uppercase tracking-[0.2em] text-ink link-underline"
              >
                @atelier.baa
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        kicker="Looking for something particular?"
        titleLines={["Tell us what", <span key="2">you&apos;re after.</span>]}
        body="Hunting a specific piece, period, or material? We source rare objects on request, so share what you have in mind."
        primary={{ label: "Make a request", href: "/contact" }}
        variant="sage"
      />
    </>
  );
}
