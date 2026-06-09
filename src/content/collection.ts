export interface CollectionPiece {
  slug: string;
  title: string;
  designer?: string;
  category: string; // "Lighting", "Art", "Furniture", "Vessel"
  price?: string;
  condition?: string;
  availability?: string;
  quantity?: string;
  description: string;
  cover: string;
  gallery: { src: string; alt: string }[];
}

export const collection: CollectionPiece[] = [
  {
    slug: "amanda-pendant",
    title: "Amanda Pendant",
    designer: "Thomas Pheasant",
    category: "Lighting",
    price: "$4,000",
    condition: "Like New — no imperfections",
    availability: "Shipping or pick up in the Los Angeles area",
    quantity: "Limited",
    description:
      "Transform your space with the Amanda Pendant, a stunning design by renowned designer Thomas Pheasant. This sophisticated pendant light combines timeless elegance with modern design, making it the perfect statement piece for any room.",
    cover: "/collection/amanda-pendant/01.jpg",
    gallery: [
      { src: "/collection/amanda-pendant/01.jpg", alt: "Amanda Pendant crystal light, installed view" },
      { src: "/collection/amanda-pendant/02.jpg", alt: "Amanda Pendant detail" },
      { src: "/collection/amanda-pendant/03.jpg", alt: "Amanda Pendant in interior context" },
      { src: "/collection/amanda-pendant/04.jpg", alt: "Amanda Pendant crystal detail" },
    ],
  },
];

export const getPiece = (slug: string) =>
  collection.find((p) => p.slug === slug);
