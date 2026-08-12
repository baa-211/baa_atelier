/**
 * Shared typefaces. The site and the admin are separate root layouts, so both
 * pull their font variables from here rather than declaring them twice.
 */

import { Playfair_Display, Hanken_Grotesk, Sacramento } from "next/font/google";

export const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const sacramento = Sacramento({
  variable: "--font-script",
  subsets: ["latin"],
  display: "swap",
  weight: "400",
});

export const fontVariables = `${playfair.variable} ${hanken.variable} ${sacramento.variable}`;
