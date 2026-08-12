/**
 * Content shapes for the whole site.
 *
 * This module is intentionally dependency-free so it can be imported from
 * client components. Anything that touches the filesystem lives in
 * `store.ts`, which is server-only.
 */

/* ------------------------------------------------------------------ *
   Projects
 * ------------------------------------------------------------------ */

export type ProjectCategory = "commercial" | "residential";

export interface GalleryImage {
  src: string;
  alt: string;
  tall?: boolean;
}

export interface Credit {
  label: string;
  value: string;
}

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
  credits: Credit[];
  gallery: GalleryImage[];
}

/* ------------------------------------------------------------------ *
   Collection
 * ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ *
   Services
 * ------------------------------------------------------------------ */

export interface Offering {
  title: string;
  blurb: string;
  points: string[];
  image: string;
  cta: { label: string; href: string };
}

export interface Finish {
  name: string;
  note: string;
  image: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  body: string;
}

export interface ServicesContent {
  offerings: Offering[];
  finishes: Finish[];
  processSteps: ProcessStep[];
}

/* ------------------------------------------------------------------ *
   Site
 * ------------------------------------------------------------------ */

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteContent {
  name: string;
  owner: string;
  tagline: string;
  email: string;
  phone: string;
  phoneHref: string;
  instagram: string;
  instagramUrl: string;
  locations: string[];
  intro: string;
  nav: NavItem[];
}

/** Everything the editor can touch, keyed by the file it lives in. */
export interface ContentBundle {
  site: SiteContent;
  projects: Project[];
  collection: CollectionPiece[];
  services: ServicesContent;
}

export type ContentKey = keyof ContentBundle;
