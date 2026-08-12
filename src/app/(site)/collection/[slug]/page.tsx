import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollection, getPiece, getSite } from "@/content/store";
import { PieceGallery } from "@/components/collection/piece-gallery";
import { Reveal } from "@/components/motion/reveal";

export async function generateStaticParams() {
  return (await getCollection()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = await getPiece(slug);
  if (!piece) return {};
  return {
    title: piece.title,
    description: piece.description,
    openGraph: { title: piece.title, description: piece.description, images: [piece.cover] },
  };
}

export default async function PiecePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [piece, site] = await Promise.all([getPiece(slug), getSite()]);
  if (!piece) notFound();

  const inquireSubject = encodeURIComponent(`Collection inquiry: ${piece.title}`);
  const inquireBody = encodeURIComponent(
    `Hi Baha,\n\nI'm interested in the ${piece.title}${
      piece.designer ? ` by ${piece.designer}` : ""
    }. Could you share more details on availability?\n\nThank you,`,
  );
  const mailto = `mailto:${site.email}?subject=${inquireSubject}&body=${inquireBody}`;

  const facts: { label: string; value: string }[] = [
    piece.price ? { label: "Price", value: piece.price } : null,
    piece.condition ? { label: "Condition", value: piece.condition } : null,
    piece.quantity ? { label: "Quantity", value: piece.quantity } : null,
    piece.availability ? { label: "Availability", value: piece.availability } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <article className="mx-auto max-w-[1500px] px-5 pb-28 pt-32 sm:px-8 sm:pb-36 sm:pt-40">
      <Link
        href="/collection"
        className="mb-8 inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-ink-soft hover:text-ink"
      >
        &larr; Collection
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <PieceGallery images={piece.gallery} title={piece.title} />
        </Reveal>

        <Reveal delay={0.1} className="lg:py-6">
          <p className="kicker text-sage">{piece.category}</p>
          <h1 className="font-display mt-4 text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02] text-ink">
            {piece.title}
          </h1>
          {piece.designer && (
            <p className="mt-3 text-lg text-ink-soft">by {piece.designer}</p>
          )}

          <p className="mt-8 text-lg leading-relaxed text-ink-soft">
            {piece.description}
          </p>

          <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
            {facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-6 py-3.5">
                <dt className="text-sm uppercase tracking-[0.14em] text-ink-faint">
                  {f.label}
                </dt>
                <dd className="text-right text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href={mailto}
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-ink px-8 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-sage-deep"
            >
              Acquire this piece
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full border border-ink/25 px-8 py-4 text-sm uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper"
            >
              Contact form
            </Link>
          </div>

          <p className="mt-5 text-sm text-ink-faint">
            Questions about shipping or pick-up? Reach out directly at{" "}
            <a href={`mailto:${site.email}`} className="link-underline text-ink-soft">
              {site.email}
            </a>
            .
          </p>
        </Reveal>
      </div>
    </article>
  );
}
