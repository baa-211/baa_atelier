/**
 * What baa atelier actually offers: the commercial heart of the site.
 * Two revenue streams: hand-applied finishing services (commissions) and a
 * curated collection of objects for sale.
 */

export interface Offering {
  title: string;
  blurb: string;
  points: string[];
  image: string;
  cta: { label: string; href: string };
}

export const offerings: Offering[] = [
  {
    title: "Artisan Wall Finishes",
    blurb:
      "Hand-applied Roman clay, limewash, lime & Venetian plaster, and Marmorino: the textured, light-catching surfaces we're known for.",
    points: ["Roman clay & limewash", "Lime / Venetian plaster", "Marmorino Tintoretto"],
    image: "/projects/residential/roman-clay/01-wall.jpg",
    cta: { label: "Finish my walls", href: "/contact" },
  },
  {
    title: "Feature & Accent Walls",
    blurb:
      "A single statement wall that anchors the whole room, designed, color-matched, and troweled by hand to your space.",
    points: ["Custom color direction", "Depth & movement", "Sealed to last"],
    image: "/projects/residential/modern-dark/01-wall.jpg",
    cta: { label: "Start a feature wall", href: "/contact" },
  },
  {
    title: "Commercial Environments",
    blurb:
      "Full finish programs for storefronts, studios, and hospitality, with durable, characterful surfaces built for working spaces.",
    points: ["Storefronts & studios", "Restaurants & hospitality", "Durable top coats"],
    image: "/projects/commercial/form-la/01-studio.jpg",
    cta: { label: "Plan a build-out", href: "/contact" },
  },
  {
    title: "Custom Commissions",
    blurb:
      "Bespoke pieces, ceilings, facades, and one-off textures. If you can picture it, we can develop and craft it with you.",
    points: ["Bespoke textures", "Ceilings & facades", "Collaborative design"],
    image: "/textures/movement-poe.jpg",
    cta: { label: "Commission a piece", href: "/contact" },
  },
];

export interface Finish {
  name: string;
  note: string;
  image: string;
}

export const finishes: Finish[] = [
  { name: "Roman Clay", note: "Earthy, troweled depth", image: "/projects/residential/roman-clay/01-wall.jpg" },
  { name: "Limewash", note: "Soft, cloudy matte", image: "/textures/limewash-wonderland.jpg" },
  { name: "Marmorino", note: "Polished movement", image: "/textures/movement-treasure.jpg" },
  { name: "Lime Plaster", note: "Architectural texture", image: "/projects/residential/modern-dark/01-wall.jpg" },
];

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
}

export const processSteps: ProcessStep[] = [
  {
    step: "01",
    title: "Consultation",
    body: "We talk through your space, its light, and the feeling you want, on-site or from your photos and plans.",
  },
  {
    step: "02",
    title: "Material & Color",
    body: "We prepare finish and color samples so you can see and touch the surface before a single wall is started.",
  },
  {
    step: "03",
    title: "Handcrafted Application",
    body: "Each layer is troweled by hand in multiple passes, with intentional movement and depth no roller can match.",
  },
  {
    step: "04",
    title: "Protective Finish",
    body: "We seal every surface with the right protective top coat, so it stays beautiful and durable for years.",
  },
];
