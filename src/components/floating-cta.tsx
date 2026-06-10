"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/**
 * Persistent conversion anchor that slides in once the visitor has scrolled past
 * the hero, on every page except /contact (where the whole page is the form).
 */
export function FloatingCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hidden = pathname === "/contact";

  return (
    <AnimatePresence>
      {show && !hidden && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40"
        >
          <Link
            href="/contact"
            className="group flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-paper shadow-lg shadow-ink/20 transition-colors hover:bg-sage-deep"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage-soft opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-sage-soft" />
            </span>
            Start a project
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
