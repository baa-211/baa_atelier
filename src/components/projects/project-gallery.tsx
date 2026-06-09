"use client";

import { ParallaxImage } from "@/components/motion/parallax-image";

/**
 * Editorial gallery — images laid out in an asymmetric rhythm. Tall images
 * take a narrower column; wide images go full measure. Each drifts with
 * parallax for depth.
 */
export function ProjectGallery({
  images,
}: {
  images: { src: string; alt: string; tall?: boolean }[];
}) {
  return (
    <div className="mx-auto max-w-[1500px] px-5 sm:px-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {images.map((img, i) => {
          // alternate spans for an editorial rhythm
          const span = img.tall
            ? "md:col-span-5"
            : i % 3 === 0
            ? "md:col-span-12"
            : "md:col-span-7";
          const aspect = img.tall
            ? "aspect-[3/4]"
            : span.includes("12")
            ? "aspect-[16/9]"
            : "aspect-[4/3]";
          return (
            <figure
              key={img.src + i}
              className={`${span} ${i % 2 === 1 ? "md:mt-12" : ""}`}
            >
              <ParallaxImage
                src={img.src}
                alt={img.alt}
                className={`relative w-full ${aspect} bg-paper-deep`}
                sizes="(max-width: 768px) 100vw, 60vw"
                amount={10}
              />
              <figcaption className="mt-3 text-xs uppercase tracking-[0.16em] text-ink-faint">
                {img.alt}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
