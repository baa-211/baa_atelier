"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import type { Project } from "@/content/projects";

/**
 * Editorial project card — image with a slow zoom + title overlay on the
 * cover, a corner-pinned type label. Used in home previews and project grids.
 */
export function ProjectCard({
  project,
  index = 0,
  priority,
}: {
  project: Project;
  index?: number;
  priority?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={`/projects/${project.slug}`} className="group block">
        <div className="relative aspect-[3/4] overflow-hidden bg-paper-deep">
          <Image
            src={project.cover}
            alt={project.title}
            fill
            priority={priority}
            sizes="(max-width: 768px) 90vw, (max-width: 1200px) 45vw, 30vw"
            className="object-cover transition-transform duration-[1.1s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          {/* gradient for legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/0 to-ink/15" />
          <h3 className="font-display absolute left-5 top-4 right-5 text-2xl text-paper drop-shadow-sm sm:text-3xl">
            {project.title}
          </h3>
          <p className="absolute bottom-4 left-5 right-5 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-paper/90">
            {project.type}
          </p>
          {/* hover arrow */}
          <span className="absolute bottom-4 right-5 translate-y-1 text-paper opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            &rarr;
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
