"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

/**
 * Magazine-style line reveal: each line sits behind a mask and rises into
 * view on scroll. A single container drives the in-view trigger and staggers
 * its child lines (more reliable than per-child observers on clipped nodes).
 */
export function MaskHeading({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.12,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
}) {
  const reduce = useReducedMotion();

  const container: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };
  const line: Variants = {
    hidden: { y: "110%" },
    show: {
      y: "0%",
      transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
    },
  };

  if (reduce) {
    return (
      <span className={className} style={{ display: "block" }}>
        {lines.map((l, i) => (
          <span key={i} style={{ display: "block" }} className={lineClassName}>
            {l}
          </span>
        ))}
      </span>
    );
  }

  return (
    <motion.span
      className={className}
      style={{ display: "block" }}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      {lines.map((l, i) => (
        <span
          key={i}
          style={{ display: "block", overflow: "hidden", paddingBottom: "0.08em" }}
        >
          <motion.span
            variants={line}
            style={{ display: "block", willChange: "transform" }}
            className={lineClassName}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
