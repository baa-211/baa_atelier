export const site = {
  name: "baa atelier",
  owner: "Baha Irs",
  tagline: "Movement & Texture",
  email: "info@atelierbaa.com",
  phone: "(323) 497-3794",
  phoneHref: "tel:+13234973794",
  instagram: "@atelier.baa",
  instagramUrl: "https://www.instagram.com/atelier.baa",
  locations: ["Istanbul", "Los Angeles", "San Diego"],
  intro:
    "Through handcrafted finishes, architectural surfaces, and curated material applications, each space is approached as a layered composition shaped by light, movement, and human touch.",
  nav: [
    { label: "Projects", href: "/projects" },
    { label: "Collection", href: "/collection" },
    { label: "Services", href: "/#services" },
    { label: "About", href: "/about" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];
