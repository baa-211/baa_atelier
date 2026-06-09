"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useRef } from "react";
import Image from "next/image";

/**
 * Image inside an overflow-hidden frame whose subject drifts slower than the
 * page — the quiet parallax that gives the site depth. The inner image is
 * over-scaled so the drift never reveals an edge.
 */
export function ParallaxImage({
  src,
  alt,
  className,
  sizes = "100vw",
  priority,
  amount = 14,
  scale = 1.18,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** vertical drift in % of frame height */
  amount?: number;
  scale?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    [`-${amount}%`, `${amount}%`],
  );

  return (
    <div ref={ref} className={`overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="absolute inset-0"
        style={
          reduce
            ? undefined
            : { y, scale, height: `${100}%`, willChange: "transform" }
        }
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </motion.div>
    </div>
  );
}
