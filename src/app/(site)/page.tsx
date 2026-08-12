import { Hero } from "@/components/sections/hero";
import { Intro } from "@/components/sections/intro";
import { Services } from "@/components/sections/services";
import { Finishes } from "@/components/sections/finishes";
import { Process } from "@/components/sections/process";
import { ProjectsPreview } from "@/components/sections/projects-preview";
import { Banner } from "@/components/banner";
import { CtaBand } from "@/components/cta-band";
import { getSite } from "@/content/store";

export default async function Home() {
  const site = await getSite();

  return (
    <>
      <Hero site={site} />

      {/* what we do */}
      <Intro />

      {/* services: what we make for you */}
      <Services />

      {/* the materials we work in */}
      <Finishes />

      {/* commercial work */}
      <ProjectsPreview
        category="commercial"
        kicker="Commercial"
        viewAllHref="/projects/commercial"
      />

      {/* residential */}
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
        subline="Atmosphere through texture. Spaces built with feeling."
        cta={{ label: "Residential projects", href: "/projects/residential" }}
      />

      <ProjectsPreview
        category="residential"
        kicker="Residential"
        viewAllHref="/projects/residential"
      />

      {/* how we work */}
      <Process />

      {/* mid-page conversion push */}
      <CtaBand
        kicker="Ready when you are"
        titleLines={[
          "Let's transform",
          <span key="2">
            your <span className="italic">space</span>.
          </span>,
        ]}
        body="Tell us about your walls, your timeline, and the feeling you're after. We'll come back with finishes, color, and a plan."
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "See the process", href: "/#services" }}
        variant="ink"
      />

      {/* collection: for sale */}
      <Banner
        image="/home/art-furniture.jpg"
        alt="Ornate vintage frame from the baa atelier collection"
        kicker="The Collection · For acquisition"
        titleLines={[
          <span key="1">
            Art <span className="italic font-normal">&amp;</span> Objects
          </span>,
        ]}
        subline="Rare finds and collectible pieces: art, furniture, lighting, and vessels, all available to acquire."
        cta={{ label: "Shop the collection", href: "/collection" }}
        height="medium"
      />
    </>
  );
}
