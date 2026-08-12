import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { FloatingCta } from "@/components/floating-cta";
import { getSite } from "@/content/store";

export const metadata: Metadata = {
  metadataBase: new URL("https://atelierbaa.com"),
  title: {
    default: "baa atelier · Movement & Texture",
    template: "%s · baa atelier",
  },
  description:
    "baa atelier creates handcrafted finishes, architectural surfaces, and curated material applications. Roman clay, limewash, and lime plaster artistry for residential and commercial spaces. Istanbul · Los Angeles · San Diego.",
  keywords: [
    "Roman clay",
    "limewash",
    "lime plaster",
    "Venetian plaster",
    "artisan paint finishes",
    "accent walls",
    "Marmorino",
    "luxury interior finishes",
    "Los Angeles",
  ],
  openGraph: {
    title: "baa atelier · Movement & Texture",
    description:
      "Handcrafted finishes, architectural surfaces, and curated material applications.",
    type: "website",
    images: ["/hero/hero-lounge.jpg"],
  },
  icons: { icon: "/favicon.ico" },
};

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const site = await getSite();

  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="grain min-h-full bg-paper text-ink">
        <SmoothScroll>
          <Nav nav={site.nav} site={site} />
          <main>{children}</main>
          <Footer site={site} />
          <FloatingCta />
        </SmoothScroll>
      </body>
    </html>
  );
}
