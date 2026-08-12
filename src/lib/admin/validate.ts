/**
 * Normalisers for content coming off the editor forms.
 *
 * Server actions are a public endpoint, so nothing from the browser is trusted:
 * every value is coerced to its expected type and unknown keys are dropped
 * before anything is written to disk.
 */

import type {
  CollectionPiece,
  Offering,
  Project,
  ProjectCategory,
  ServicesContent,
  SiteContent,
} from "@/content/types";
import { slugify } from "./slug";

export class ValidationError extends Error {}

const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** Optional field: kept off the object entirely when blank, so JSON stays tidy. */
const optional = (value: unknown): string | undefined => {
  const s = str(value);
  return s.length > 0 ? s : undefined;
};

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const strings = (value: unknown): string[] =>
  list(value).map(str).filter((s) => s.length > 0);

function require_(value: string, label: string): string {
  if (!value) throw new ValidationError(`${label} is required.`);
  return value;
}

function requireSlug(value: unknown, label: string): string {
  const slug = slugify(str(value));
  if (!slug) throw new ValidationError(`${label} needs a web address (slug).`);
  return slug;
}

function assertUniqueSlugs(slugs: string[], label: string): void {
  const seen = new Set<string>();
  for (const slug of slugs) {
    if (seen.has(slug)) {
      throw new ValidationError(
        `Two ${label} share the web address "${slug}". Slugs must be unique.`,
      );
    }
    seen.add(slug);
  }
}

/** Image paths are always site-root-relative, e.g. "/projects/x/01.jpg". */
function imagePath(value: unknown, label: string): string {
  const src = str(value);
  if (!src) throw new ValidationError(`${label} needs an image.`);
  if (!src.startsWith("/")) {
    throw new ValidationError(`${label} image must start with "/" (e.g. /projects/…).`);
  }
  if (src.includes("..")) throw new ValidationError(`${label} image path is not allowed.`);
  return src;
}

/* ------------------------------------------------------------------ *
   Projects
 * ------------------------------------------------------------------ */

function normaliseProject(raw: unknown): Project {
  const input = (raw ?? {}) as Record<string, unknown>;
  const title = require_(str(input.title), "Project title");
  const category: ProjectCategory =
    input.category === "commercial" ? "commercial" : "residential";

  return {
    slug: requireSlug(input.slug || title, `Project "${title}"`),
    title,
    category,
    type: require_(str(input.type), `Project "${title}" type`),
    ...(optional(input.location) ? { location: optional(input.location) } : {}),
    ...(optional(input.year) ? { year: optional(input.year) } : {}),
    cover: imagePath(input.cover, `Project "${title}"`),
    intro: require_(str(input.intro), `Project "${title}" introduction`),
    finishes: strings(input.finishes),
    credits: list(input.credits)
      .map((c) => {
        const credit = (c ?? {}) as Record<string, unknown>;
        return { label: str(credit.label), value: str(credit.value) };
      })
      .filter((c) => c.label || c.value),
    gallery: list(input.gallery)
      .map((g) => {
        const image = (g ?? {}) as Record<string, unknown>;
        return {
          src: str(image.src),
          alt: str(image.alt),
          ...(image.tall === true ? { tall: true as const } : {}),
        };
      })
      .filter((g) => g.src.length > 0),
  };
}

export function normaliseProjects(raw: unknown): Project[] {
  const projects = list(raw).map(normaliseProject);
  assertUniqueSlugs(
    projects.map((p) => p.slug),
    "projects",
  );
  return projects;
}

/* ------------------------------------------------------------------ *
   Collection
 * ------------------------------------------------------------------ */

function normalisePiece(raw: unknown): CollectionPiece {
  const input = (raw ?? {}) as Record<string, unknown>;
  const title = require_(str(input.title), "Piece title");

  return {
    slug: requireSlug(input.slug || title, `Piece "${title}"`),
    title,
    ...(optional(input.designer) ? { designer: optional(input.designer) } : {}),
    category: require_(str(input.category), `Piece "${title}" category`),
    ...(optional(input.price) ? { price: optional(input.price) } : {}),
    ...(optional(input.condition) ? { condition: optional(input.condition) } : {}),
    ...(optional(input.availability) ? { availability: optional(input.availability) } : {}),
    ...(optional(input.quantity) ? { quantity: optional(input.quantity) } : {}),
    description: require_(str(input.description), `Piece "${title}" description`),
    cover: imagePath(input.cover, `Piece "${title}"`),
    gallery: list(input.gallery)
      .map((g) => {
        const image = (g ?? {}) as Record<string, unknown>;
        return { src: str(image.src), alt: str(image.alt) };
      })
      .filter((g) => g.src.length > 0),
  };
}

export function normaliseCollection(raw: unknown): CollectionPiece[] {
  const pieces = list(raw).map(normalisePiece);
  assertUniqueSlugs(
    pieces.map((p) => p.slug),
    "collection pieces",
  );
  return pieces;
}

/* ------------------------------------------------------------------ *
   Services
 * ------------------------------------------------------------------ */

function normaliseOffering(raw: unknown): Offering {
  const input = (raw ?? {}) as Record<string, unknown>;
  const title = require_(str(input.title), "Service title");
  const cta = (input.cta ?? {}) as Record<string, unknown>;

  return {
    title,
    blurb: str(input.blurb),
    points: strings(input.points),
    image: imagePath(input.image, `Service "${title}"`),
    cta: {
      label: str(cta.label) || "Get in touch",
      href: str(cta.href) || "/contact",
    },
  };
}

export function normaliseServices(raw: unknown): ServicesContent {
  const input = (raw ?? {}) as Record<string, unknown>;

  return {
    offerings: list(input.offerings).map(normaliseOffering),
    finishes: list(input.finishes)
      .map((f) => {
        const finish = (f ?? {}) as Record<string, unknown>;
        const name = require_(str(finish.name), "Finish name");
        return {
          name,
          note: str(finish.note),
          image: imagePath(finish.image, `Finish "${name}"`),
        };
      }),
    processSteps: list(input.processSteps).map((s, i) => {
      const step = (s ?? {}) as Record<string, unknown>;
      return {
        step: str(step.step) || String(i + 1).padStart(2, "0"),
        title: require_(str(step.title), `Process step ${i + 1} title`),
        body: str(step.body),
      };
    }),
  };
}

/* ------------------------------------------------------------------ *
   Site
 * ------------------------------------------------------------------ */

export function normaliseSite(raw: unknown): SiteContent {
  const input = (raw ?? {}) as Record<string, unknown>;
  const email = require_(str(input.email), "Studio email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError("That studio email doesn't look quite right.");
  }

  return {
    name: require_(str(input.name), "Studio name"),
    owner: require_(str(input.owner), "Owner name"),
    tagline: str(input.tagline),
    email,
    phone: str(input.phone),
    phoneHref: str(input.phoneHref),
    instagram: str(input.instagram),
    instagramUrl: str(input.instagramUrl),
    locations: strings(input.locations),
    intro: str(input.intro),
    nav: list(input.nav)
      .map((n) => {
        const item = (n ?? {}) as Record<string, unknown>;
        return { label: str(item.label), href: str(item.href) };
      })
      .filter((n) => n.label && n.href),
  };
}
