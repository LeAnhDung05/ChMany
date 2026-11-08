import type { Metadata } from "next";
import { Suspense } from "react";
import { Be_Vietnam_Pro, Inter } from "next/font/google";
import { siteConfig } from "@/config/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`scroll-smooth ${beVietnamPro.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased flex flex-col justify-between">
        <div className="flex-1 flex flex-col">
          <Suspense fallback={<div className="h-16 border-b border-border bg-white" aria-hidden="true" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
        </div>
        <Footer />
      </body>
    </html>
  );
}

