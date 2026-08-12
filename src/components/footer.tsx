"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { SiteContent } from "@/content/types";

export function Footer({ site }: { site: SiteContent }) {
  const pathname = usePathname();
  const showCta = pathname !== "/contact";
  return (
    <footer className="relative overflow-hidden bg-teal-deep text-paper/80">
      <div className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        {/* big editorial sign-off */}
        {showCta && (
        <div className="flex flex-col gap-12 border-b border-paper/15 pb-16 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="kicker text-sage-soft">Let&apos;s build something textured</p>
            <h2 className="font-display mt-5 text-[clamp(2.5rem,7vw,6rem)] leading-[0.95] text-paper">
              Contact <span className="italic">me</span>!
            </h2>
          </div>
          <Link
            href="/contact"
            className="group inline-flex w-fit items-center gap-3 rounded-full border border-paper/30 px-7 py-4 text-sm uppercase tracking-[0.2em] text-paper transition-colors hover:bg-paper hover:text-teal-deep"
          >
            Start a project
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        </div>
        )}

        {/* columns */}
        <div className={`grid gap-12 sm:grid-cols-2 lg:grid-cols-4 ${showCta ? "mt-16" : ""}`}>
          <div className="sm:col-span-2 lg:col-span-1">
            <span
              className="text-4xl text-paper"
              style={{ fontFamily: "var(--font-script)" }}
            >
              baa
            </span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/65">
              Handcrafted finishes, architectural surfaces, and curated material
              applications, composed with light, movement, and the human touch.
            </p>
          </div>

          <div>
            <h3 className="kicker text-paper/45">Explore</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {site.nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link-underline text-paper/80 hover:text-paper">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="kicker text-paper/45">Contact</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              <li>
                <a href={`mailto:${site.email}`} className="link-underline text-paper/80 hover:text-paper">
                  {site.email}
                </a>
              </li>
              <li>
                <a href={site.phoneHref} className="link-underline text-paper/80 hover:text-paper">
                  {site.phone}
                </a>
              </li>
              <li>
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline text-paper/80 hover:text-paper"
                >
                  Instagram {site.instagram}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="kicker text-paper/45">Studios</h3>
            <ul className="mt-5 space-y-2.5 text-sm text-paper/80">
              {site.locations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center gap-6 border-t border-paper/15 pt-8 text-xs uppercase tracking-[0.2em] text-paper/45 sm:flex-row sm:justify-between">
          <span>
            {site.owner} · &copy; {new Date().getFullYear()} {site.name}
          </span>
          <Image
            src="/brand/signature.png"
            alt="baa signature"
            width={120}
            height={44}
            className="opacity-70 invert"
          />
        </div>
      </div>
    </footer>
  );
}
