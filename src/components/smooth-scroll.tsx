"use client";

import { ReactLenis } from "lenis/react";
import type { ReactNode } from "react";

/**
 * Site-wide momentum smooth-scroll. Lenis drives the scroll position so
 * scroll-linked animations (Motion `useScroll`, GSAP ScrollTrigger) stay
 * buttery. Honors prefers-reduced-motion by handing control back to the
 * browser's native scroll.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
      }}
    >
      {children}
    </ReactLenis>
  );
}
