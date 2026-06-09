import { Hero } from "@/components/sections/hero";
import { Intro } from "@/components/sections/intro";
import { ProjectsPreview } from "@/components/sections/projects-preview";
import { Banner } from "@/components/banner";

export default function Home() {
  return (
    <>
      <Hero />
      <Intro />

      <ProjectsPreview
        category="commercial"
        kicker="Commercial"
        viewAllHref="/projects/commercial"
      />

      <Banner
        image="/home/residential-banner.jpg"
        alt="Minimal interior with structural columns and textured surfaces"
        kicker="Residential"
        titleLines={[
          "Atmosphere",
          <span key="2">
            <span className="italic font-normal">&amp;</span> Feeling
          </span>,
        ]}
        subline="Atmosphere through texture — spaces built with feeling."
      />

      <ProjectsPreview
        category="residential"
        kicker="Residential"
        viewAllHref="/projects/residential"
      />

      <Banner
        image="/home/art-furniture.jpg"
        alt="Ornate vintage frame from the baa atelier collection"
        kicker="The Collection"
        titleLines={[
          <span key="1">
            Art <span className="italic font-normal">&amp;</span> Furniture
          </span>,
        ]}
        subline="Rare finds, collectible pieces, and curated objects — discovered and offered by the atelier."
        cta={{ label: "Explore the collection", href: "/collection" }}
        height="medium"
      />

      <Banner
        image="/home/contact-texture.jpg"
        alt="Deep teal artisan texture"
        titleLines={[
          <span key="1">
            Contact <span className="italic font-normal">me</span>!
          </span>,
        ]}
        subline="Residential, commercial, or a custom commission — let's talk about your space."
        cta={{ label: "Start a project", href: "/contact" }}
        height="medium"
      />
    </>
  );
}
