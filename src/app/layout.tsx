import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";

import { NavBar } from "@/components/NavBar";
import "./globals.css";

const bodyFont = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const headingFont = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "The Bagel Atlas",
    template: "%s | The Bagel Atlas",
  },
  description:
    "A critic-sourced, editor-curated atlas of the best bagel shops in major US cities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headingFont.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[color:var(--color-background)] text-[color:var(--color-ink)]">
        <div className="grain pointer-events-none fixed inset-0 opacity-60" />
        <div className="relative flex min-h-full flex-col">
          <NavBar />
          {children}
        </div>
      </body>
    </html>
  );
}
