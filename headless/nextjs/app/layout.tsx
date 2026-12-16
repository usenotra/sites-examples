import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { SITE_URL } from "@/lib/notra";
import "./globals.css";
import "./prose.css";

const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-heading" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Loomwell", template: "%s · Loomwell" },
  description: "Async standups and weekly notes for remote teams.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>
        <header className="header">
          <div className="shell header-inner">
            <Link className="brand" href="/blog">
              <Image src="/logo.svg" alt="" width={28} height={28} priority />
              Loomwell
            </Link>
            <nav aria-label="Main">
              <Link href="/blog">Blog</Link>
              <Link href="/changelog">Changelog</Link>
              <a className="button" href="https://usenotra.com">
                Try Loomwell
              </a>
            </nav>
          </div>
        </header>
        <main className="shell">{children}</main>
        <footer className="footer">
          <div className="shell footer-inner">
            <span>© 2026 Loomwell</span>
            <nav aria-label="Footer">
              <Link href="/blog">Blog</Link>
              <Link href="/changelog">Changelog</Link>
              <a href="/sitemap.xml">Sitemap</a>
              <a href="https://usenotra.com">Content by Notra</a>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
