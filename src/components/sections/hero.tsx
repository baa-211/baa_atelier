"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useRef } from "react";
import type { SiteContent } from "@/content/types";

export function Hero({ site }: { site: SiteContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // hero parallax + fade as you scroll past
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-32%"]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] w-full overflow-hidden">
      <motion.div
        className="absolute inset-0"
        style={reduce ? undefined : { y: imgY, scale: imgScale }}
      >
        <Image
          src="/hero/hero-lounge.jpg"
          alt="Warm, textured interior with hand-finished feature wall"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>

      {/* tonal wash for legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/20 to-ink/60" />

      <motion.div
        style={reduce ? { opacity: 1 } : { y: textY, opacity: overlayOpacity }}
        className="relative z-10 flex h-full flex-col justify-end pb-[12vh] sm:pb-[14vh]"
      >
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="kicker mb-5 text-paper/85"
          >
            Artisan finishes · Istanbul / Los Angeles / San Diego
          </motion.p>

          <h1 className="font-display text-paper">
            {["Movement", "& Texture"].map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block display-xl"
                  initial={reduce ? false : { y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 1.1,
                    delay: 0.4 + i * 0.14,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {i === 1 ? (
                    <span>
                      <span className="italic font-normal">&amp;</span> Texture
                    </span>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base text-paper/90 sm:text-lg"
          >
            Handcrafted Roman clay, limewash &amp; plaster finishes for
            residential and commercial spaces, plus a curated collection of
            rare objects.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="/contact"
              className="group inline-flex items-center gap-3 rounded-full bg-paper px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-sage hover:text-paper"
            >
              Start a project
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                &rarr;
              </span>
            </a>
            <a
              href="/projects"
              className="inline-flex items-center gap-3 rounded-full border border-paper/50 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-paper backdrop-blur-sm transition-colors hover:bg-paper/10"
            >
              View our work
            </a>
          </motion.div>
        </div>
      </motion.div>

      {/* scroll cue */}
      <motion.div
        style={{ opacity: overlayOpacity }}
        className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2 text-paper/70"
        >
          <span className="text-[0.62rem] uppercase tracking-[0.3em]">Scroll</span>
          <span className="h-10 w-px bg-paper/50" />
        </motion.div>
      </motion.div>

      <span className="sr-only">{site.intro}</span>
    </section>
  );
}
