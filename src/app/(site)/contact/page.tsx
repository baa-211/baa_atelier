import type { Metadata } from "next";
import { Banner } from "@/components/banner";
import { ContactForm } from "@/components/contact/contact-form";
import { Reveal } from "@/components/motion/reveal";
import { getSite } from "@/content/store";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project with baa atelier for residential, commercial, or a custom commission work. Istanbul · Los Angeles · San Diego.",
};

export default async function ContactPage() {
  const site = await getSite();

  return (
    <>
      <Banner
        image="/home/contact-texture.jpg"
        alt="Deep teal artisan texture"
        titleLines={[
          <span key="1">
            Contact <span className="italic font-normal">me</span>!
          </span>,
        ]}
        subline="Residential, commercial, or a custom commission. Tell me about your space."
        height="medium"
      />

      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>

          <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
            <h2 className="kicker text-ink-faint">Direct</h2>
            <ul className="mt-6 space-y-5 text-lg">
              <li>
                <span className="block text-xs uppercase tracking-[0.18em] text-ink-faint">
                  Email
                </span>
                <a href={`mailto:${site.email}`} className="link-underline text-ink">
                  {site.email}
                </a>
              </li>
              <li>
                <span className="block text-xs uppercase tracking-[0.18em] text-ink-faint">
                  Phone
                </span>
                <a href={site.phoneHref} className="link-underline text-ink">
                  {site.phone}
                </a>
              </li>
              <li>
                <span className="block text-xs uppercase tracking-[0.18em] text-ink-faint">
                  Instagram
                </span>
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-ink"
                >
                  {site.instagram}
                </a>
              </li>
            </ul>

            <h2 className="kicker mt-12 text-ink-faint">Studios</h2>
            <ul className="mt-6 space-y-2">
              {site.locations.map((l) => (
                <li key={l} className="font-display text-2xl text-ink">
                  {l}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
