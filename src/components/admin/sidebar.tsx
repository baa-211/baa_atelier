"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/admin/actions";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/collection", label: "Collection" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/site", label: "Studio details" },
  { href: "/admin/media", label: "Media" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="shrink-0 bg-teal-deep text-paper lg:sticky lg:top-0 lg:h-screen lg:w-64">
      <div className="flex h-full flex-col px-6 py-6 lg:py-8">
        <Link href="/admin" className="flex items-baseline gap-2.5">
          <span className="text-3xl" style={{ fontFamily: "var(--font-script)" }}>
            baa
          </span>
          <span className="text-[0.6rem] uppercase tracking-[0.24em] text-paper/55">
            Studio admin
          </span>
        </Link>

        <nav className="mt-7 flex flex-wrap gap-1.5 lg:mt-10 lg:flex-col lg:gap-0.5">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href, link.exact) ? "page" : undefined}
              className={`rounded-lg px-3.5 py-2 text-sm transition-colors ${
                isActive(link.href, link.exact)
                  ? "bg-paper/15 text-paper"
                  : "text-paper/65 hover:bg-paper/8 hover:text-paper"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-7 space-y-3 border-t border-paper/15 pt-5 text-sm lg:mt-auto">
          <Link
            href="/"
            target="_blank"
            className="block text-paper/65 transition-colors hover:text-paper"
          >
            View the live site ↗
          </Link>
          <form action={signOut}>
            <button
              type="submit"
              className="text-paper/65 transition-colors hover:text-paper"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
