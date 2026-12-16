import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontVariables } from "./fonts";
import { buttonClass } from "@/lib/styles";

export const metadata: Metadata = {
  title: "404 — Page not found",
  robots: { index: false, follow: true },
};

/** Shown for URLs that match no route at all (bypasses the locale layout). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="shell flex min-h-svh flex-col justify-center gap-10 py-24">
          <p className="font-mono text-sm text-paper-faint">404</p>
          <h1 className="text-display font-light">
            Page not found.
            <br />
            <span lang="ru" className="text-paper-dim">
              Страница не найдена.
            </span>
          </h1>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className={buttonClass("primary")}>
              Back to the homepage
            </Link>
            <Link href="/ru" lang="ru" hrefLang="ru" className={buttonClass("secondary")}>
              На главную
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
