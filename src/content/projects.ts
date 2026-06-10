export type ProjectCategory = "commercial" | "residential";

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  type: string; // e.g. "Floral Studio & Plant Shop"
  location?: string;
  year?: string;
  cover: string;
  intro: string;
  finishes: string[];
  credits: { label: string; value: string }[];
  gallery: { src: string; alt: string; tall?: boolean }[];
}

export const projects: Project[] = [
  {
    slug: "nysa-botanica",
    title: "Nysa Botanica",
    category: "commercial",
    type: "Floral Studio & Plant Shop",
    location: "Los Angeles",
    cover: "/projects/commercial/nysa-botanica/03-mirror.jpg",
    intro:
      "Design direction, color selection, and handcrafted material application for this commercial space. A layered, living environment where greenery meets warm, troweled surfaces.",
    finishes: [
      "Commercial Roman Clay & Limestone Plaster application by baa atelier",
      "Chemically aged mirror, timber detailing, and decorative tile additions",
      "Finished with a protective top coat",
    ],
    credits: [
      { label: "Oatmeal / Roman Clay", value: "@portolapaints" },
      { label: "Oatmeal / Marmorino Tintoretto", value: "@meodedpaint" },
    ],
    gallery: [
      { src: "/projects/commercial/nysa-botanica/03-mirror.jpg", alt: "Chemically aged mirror detail with troweled clay surround", tall: true },
      { src: "/projects/commercial/nysa-botanica/01-storefront.jpg", alt: "Nysa Botanica storefront exterior with greenery" },
      { src: "/projects/commercial/nysa-botanica/02-floral.jpg", alt: "Floral arrangement against warm interior tones" },
    ],
  },
  {
    slug: "form-la",
    title: "FORM LA",
    category: "commercial",
    type: "Design Atelier",
    location: "Los Angeles",
    cover: "/projects/commercial/form-la/01-studio.jpg",
    intro:
      "A design atelier reimagined as a soft, material-forward gallery, with limestone-toned plaster, timber warmth, and a quiet palette that lets the work take the stage.",
    finishes: [
      "Limestone Plaster and lime-based wall finishes",
      "Marmorino detailing across feature surfaces",
      "Sealed with a matte protective top coat",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/commercial/form-la/01-studio.jpg", alt: "FORM LA studio interior with plaster walls", tall: true },
      { src: "/projects/commercial/form-la/02-interior.jpg", alt: "Timber-beamed studio space" },
      { src: "/projects/commercial/form-la/03-detail.jpg", alt: "Material detail at FORM LA" },
    ],
  },
  {
    slug: "la-vida",
    title: "La Vida",
    category: "commercial",
    type: "Restaurant & Catering",
    location: "Los Angeles",
    cover: "/projects/commercial/la-vida/02-space.jpg",
    intro:
      "Warm, hospitable surfaces for a restaurant and catering space, where hand-troweled plaster pairs with tile and natural texture to set a relaxed, sun-washed mood.",
    finishes: [
      "Hand-troweled lime plaster across primary walls",
      "Decorative tile coordination and warm color direction",
      "Durable, food-service-ready protective sealant",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/commercial/la-vida/02-space.jpg", alt: "La Vida interior with tiled counter" },
      { src: "/projects/commercial/la-vida/01-counter.jpg", alt: "Counter detail at La Vida", tall: true },
    ],
  },
  {
    slug: "asado-gaucho",
    title: "Asado Gaucho",
    category: "commercial",
    type: "Restaurant & Catering",
    location: "Los Angeles",
    cover: "/projects/commercial/asado-gaucho/01-counter.jpg",
    intro:
      "A robust, characterful finish program for an Argentinian grill, with texture and depth that hold up to a working kitchen while feeling crafted and intentional.",
    finishes: [
      "Roman Clay and textured plaster across service and dining walls",
      "Brick and timber integration",
      "Heavy-duty protective top coat",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/commercial/asado-gaucho/01-counter.jpg", alt: "Asado Gaucho service counter" },
      { src: "/projects/commercial/asado-gaucho/02-bar.jpg", alt: "Bar detail at Asado Gaucho", tall: true },
    ],
  },
  {
    slug: "modern-dark",
    title: "The Dark House",
    category: "residential",
    type: "Living Room & Feature Wall",
    location: "Los Angeles",
    cover: "/projects/residential/modern-dark/01-wall.jpg",
    intro:
      "Atmosphere through texture. A deep, moody feature wall built with feeling. Layered dark plaster catches light and shadow as you move through the room.",
    finishes: [
      "Custom-tinted dark Roman Clay feature wall",
      "Hand-burnished sheen with directional movement",
      "Sealed matte top coat",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/residential/modern-dark/01-wall.jpg", alt: "Dark textured feature wall", tall: true },
      { src: "/projects/residential/modern-dark/02-bed.jpg", alt: "Bedroom with dark plaster wall", tall: true },
    ],
  },
  {
    slug: "roman-clay",
    title: "Clay & Calm",
    category: "residential",
    type: "Roman Clay Feature Wall",
    location: "San Diego",
    cover: "/projects/residential/roman-clay/01-wall.jpg",
    intro:
      "A warm Roman Clay wall that grounds the room in earth and light: soft, tactile, and quietly luxurious, paired with sculptural furniture and natural grasses.",
    finishes: [
      "Warm-toned Roman Clay, multi-pass troweled finish",
      "Subtle tonal movement and depth",
      "Protective top coat",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/residential/roman-clay/01-wall.jpg", alt: "Warm Roman clay wall with sconce", tall: true },
      { src: "/projects/residential/roman-clay/02-corner.jpg", alt: "Clay corner with sculptural chair", tall: true },
    ],
  },
  {
    slug: "basement-remodel",
    title: "Lower Level",
    category: "residential",
    type: "Basement Remodel",
    location: "Los Angeles",
    cover: "/projects/residential/basement/01-remodel.jpg",
    intro:
      "A full lower-level transformation, bringing fireplace, staircase, and brick details together with warm plaster surfaces and refined craftsmanship.",
    finishes: [
      "Warm plaster across feature walls",
      "Fireplace and brick detailing",
      "Sealed protective finish",
    ],
    credits: [{ label: "Finish system", value: "baa atelier" }],
    gallery: [
      { src: "/projects/residential/basement/01-remodel.jpg", alt: "Basement remodel with fireplace and staircase" },
    ],
  },
];

export const getProject = (slug: string) =>
  projects.find((p) => p.slug === slug);

export const projectsByCategory = (category: ProjectCategory) =>
  projects.filter((p) => p.category === category);
