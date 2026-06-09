"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const panels = [
  {
    href: "/projects/commercial",
    label: "Commercial",
    sub: "Storefronts · Studios · Hospitality",
    image: "/projects/commercial/form-la/01-studio.jpg",
  },
  {
    href: "/projects/residential",
    label: "Residential",
    sub: "Feature walls · Interiors · Remodels",
    image: "/projects/residential/roman-clay/01-wall.jpg",
  },
];

export function CategorySplit() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section className="flex h-[78vh] min-h-[520px] w-full flex-col md:flex-row">
      {panels.map((p, i) => {
        const isActive = hovered === i;
        const isDimmed = hovered !== null && hovered !== i;
        return (
          <Link
            key={p.href}
            href={p.href}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            className="group relative flex flex-1 items-center justify-center overflow-hidden transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ flexGrow: isActive ? 1.35 : isDimmed ? 0.75 : 1 }}
          >
            <Image
              src={p.image}
              alt={p.label}
              fill
              sizes="50vw"
              className={`object-cover transition-all duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? "scale-105 saturate-100" : "scale-100 saturate-[0.6]"
              }`}
            />
            <div
              className={`absolute inset-0 transition-colors duration-700 ${
                isActive ? "bg-ink/35" : "bg-ink/55"
              }`}
            />
            <div className="relative z-10 px-6 text-center text-paper">
              <span className="kicker block text-paper/70">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="font-display mt-3 text-[clamp(2.4rem,5.5vw,5rem)] leading-[0.95]">
                {p.label}
              </h2>
              <p className="mt-3 text-sm uppercase tracking-[0.18em] text-paper/80">
                {p.sub}
              </p>
              <span
                className={`mt-6 inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] transition-all duration-500 ${
                  isActive ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                }`}
              >
                View projects &rarr;
              </span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
