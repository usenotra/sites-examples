import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { SITE_URL } from "@/lib/notra";
import "./globals.css";
import "./prose.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Loomwell", template: "%s · Loomwell" },
  description: "Async standups and weekly notes for remote teams.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <header className="header">
          <div className="shell header-inner">
            <Link className="brand" href="/blog">
              <Image src="/logo.svg" alt="" width={22} height={22} priority />
              Loomwell
            </Link>
            <nav aria-label="Main">
              <Link href="/blog">Blog</Link>
              <Link href="/changelog">Changelog</Link>
            </nav>
          </div>
        </header>
        <main className="shell">{children}</main>
        <footer className="footer">
          <div className="shell footer-inner">
            <span>© 2026 Loomwell</span>
            <span>
              Built with <a href="https://usenotra.com/docs/sites/headless/quickstart">Notra headless</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
