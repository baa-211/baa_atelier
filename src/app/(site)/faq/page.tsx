import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { FaqAccordion, type Faq } from "@/components/faq-accordion";
import { getSite } from "@/content/store";
import type { SiteContent } from "@/content/types";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about baa atelier's finishes, process, materials, and commissions.",
};

const buildFaqs = (site: SiteContent): Faq[] => [
  {
    q: "What kinds of finishes do you offer?",
    a: "Roman clay, limewash, lime and Venetian plaster, and Marmorino Tintoretto, applied to feature walls, full interiors, ceilings, and architectural surfaces. Every finish is hand-troweled and tuned to the light and texture of the space.",
  },
  {
    q: "Do you work on both residential and commercial projects?",
    a: "Yes. From single accent walls in a home to complete commercial environments like studios, storefronts, and restaurants, the craft and material approach stays the same. Browse the Projects page to see both.",
  },
  {
    q: "Can you create custom or commissioned pieces?",
    a: "Absolutely. Custom feature walls, bespoke material applications, and one-off commissioned pieces are a core part of the atelier. Reach out with your idea and we'll develop it together.",
  },
  {
    q: "Which areas do you serve?",
    a: `The atelier works across ${site.locations.join(", ")}. For projects outside these areas, get in touch, as travel can often be arranged for the right commission.`,
  },
  {
    q: "How durable are the finishes?",
    a: "Each application is sealed with a protective top coat appropriate to its environment, including durable, wipeable systems for high-traffic and food-service spaces. The result is both beautiful and built to last.",
  },
  {
    q: "What is in the Collection, and is it for sale?",
    a: "The Collection is a rotating selection of rare finds and collectible pieces (art, furniture, lighting, and vessels) discovered and offered by the atelier. Each piece is available by inquiry; use the Inquire button on any piece or contact us directly.",
  },
  {
    q: "How do I start a project?",
    a: "Send a note through the Contact page with a little about your space, the surfaces you have in mind, and your timeline. We'll follow up to discuss materials, finishes, and next steps.",
  },
];

export default async function FaqPage() {
  const faqs = buildFaqs(await getSite());

  return (
    <>
      <PageHeader
        kicker="Questions"
        title="FAQ"
        lead="Everything you might want to know about the finishes, process, and commissions."
      />
      <section className="mx-auto max-w-[1500px] px-5 pb-28 sm:px-8 sm:pb-36">
        <FaqAccordion items={faqs} />
        <p className="mt-12 text-lg text-ink-soft">
          Still curious?{" "}
          <Link href="/contact" className="link-underline text-ink">
            Get in touch
          </Link>
          .
        </p>
      </section>
    </>
  );
}
