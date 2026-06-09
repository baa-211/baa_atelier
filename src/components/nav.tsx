"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Wordmark } from "@/components/wordmark";
import type { NavItem } from "@/content/site";
import { site } from "@/content/site";

export function Nav({ nav }: { nav: readonly NavItem[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // lock body scroll when the overlay menu is open
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color,padding] duration-500 ${
          scrolled || open
            ? "border-b border-ink/10 bg-paper/85 py-4 backdrop-blur-md"
            : "border-b border-transparent py-6"
        }`}
      >
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            aria-label="baa atelier — home"
            onClick={() => setOpen(false)}
            className="relative z-50"
          >
            <Wordmark className={scrolled || open ? "text-ink" : "text-paper"} />
          </Link>

          {/* desktop nav */}
          <nav className="hidden items-center gap-9 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`link-underline text-[0.82rem] font-medium uppercase tracking-[0.18em] transition-colors ${
                  scrolled ? "text-ink-soft hover:text-ink" : "text-paper/85 hover:text-paper"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className={`group ml-1 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.18em] transition-colors ${
                scrolled
                  ? "border-ink bg-ink text-paper hover:bg-sage-deep hover:border-sage-deep"
                  : "border-paper/70 text-paper hover:bg-paper hover:text-ink"
              }`}
            >
              Start a project
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">
                &rarr;
              </span>
            </Link>
          </nav>

          {/* mobile toggle */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-50 flex h-9 w-9 flex-col items-center justify-center gap-[6px] lg:hidden"
          >
            <span
              className={`h-px w-7 origin-center transition-all duration-400 ${
                scrolled || open ? "bg-ink" : "bg-paper"
              } ${open ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-7 origin-center transition-all duration-400 ${
                scrolled || open ? "bg-ink" : "bg-paper"
              } ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </header>

      {/* mobile overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-paper px-7 lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              {nav.map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="font-display block py-2 text-5xl text-ink"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <div className="mt-12 space-y-1 text-sm text-ink-soft">
              <a href={`mailto:${site.email}`} className="block link-underline w-fit">
                {site.email}
              </a>
              <a href={site.phoneHref} className="block link-underline w-fit">
                {site.phone}
              </a>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="block link-underline w-fit"
              >
                {site.instagram}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
