import type { Metadata } from "next";
import { Fraunces, Manrope, Noto_Serif_Bengali, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/app/providers";

// Self-hosted fonts via next/font — zero layout shift, no third-party request.
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ["bengali"],
  variable: "--font-display-bn",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body-bn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ARCHORA — Spaces Designed to Inspire.",
  description:
    "ARCHORA is an international architecture and interior design studio crafting luxury residences, commercial landmarks and timeless interiors. A 7one Studio portfolio project.",
  keywords: [
    "architecture", "interior design", "luxury villas", "residential design",
    "commercial architecture", "landscape design", "3D visualization", "ARCHORA",
  ],
  authors: [{ name: "7one Studio" }],
  openGraph: {
    title: "ARCHORA — Spaces Designed to Inspire.",
    description: "International architecture & interior design studio.",
    siteName: "ARCHORA",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${manrope.variable} ${notoSerifBengali.variable} ${hindSiliguri.variable} antialiased bg-background text-foreground min-h-screen`}
      >
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
