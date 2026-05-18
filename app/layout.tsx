import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Mini Lead Distribution System",
  description: "Production-ready lead distribution with persistent round-robin allocation and MongoDB-backed reliability."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={manrope.className}>
        <main>
          <SiteHeader />
          {children}
        </main>
      </body>
    </html>
  );
}
