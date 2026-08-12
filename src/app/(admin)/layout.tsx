import type { Metadata } from "next";
import "../globals.css";
import "./admin.css";
import { fontVariables } from "../fonts";

export const metadata: Metadata = {
  title: {
    default: "Studio Admin · baa atelier",
    template: "%s · Studio Admin",
  },
  robots: { index: false, follow: false },
};

/**
 * The admin is a second root layout: no smooth scroll, no marketing nav, no
 * floating CTA. It shares only the design tokens and typefaces.
 */
export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full bg-paper text-ink">{children}</body>
    </html>
  );
}
