import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Fraunces,
  Inter,
  IBM_Plex_Mono,
  Kalam,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  variable: "--font-ibm-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin", "devanagari"],
  weight: ["400", "700"],
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Batch Memories: Our Happily Ever After — BIST Bhopal",
    template: "%s | Batch Memories — BIST Bhopal",
  },
  description:
    "Four years. Eight semesters. Countless moments. One story that belongs to us. A private-by-default storybook archive of student memories from BIST Bhopal.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} ${ibmMono.variable} ${kalam.variable} ${devanagari.variable} antialiased h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#f3ebdd] text-[#23201b] selection:bg-[#f2d04b]/50 selection:text-[#23201b]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#23201b] focus:text-[#f3ebdd] focus:rounded-md focus:text-sm"
        >
          Skip to main content
        </a>
        <Suspense
          fallback={
            <header className="sticky top-0 z-50 w-full h-16 bg-[#f3ebdd]/95 border-b border-[#d9ceba]" />
          }
        >
          <Navbar />
        </Suspense>
        <main id="main-content" className="flex-1 flex flex-col relative pb-16 lg:pb-0">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
