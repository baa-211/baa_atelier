import type { Metadata } from "next";
import { Playfair_Display, Hanken_Grotesk, Sacramento } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { FloatingCta } from "@/components/floating-cta";
import { site } from "@/content/site";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const sacramento = Sacramento({
  variable: "--font-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${hanken.variable} ${sacramento.variable} h-full antialiased`}
    >
      <body className="grain min-h-full bg-paper text-ink">
        <SmoothScroll>
          <Nav nav={site.nav} />
          <main>{children}</main>
          <Footer />
          <FloatingCta />
        </SmoothScroll>
      </body>
    </html>
  );
}
