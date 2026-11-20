import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Providers } from "@/components/app/providers";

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Manrope:wght@300;400;500;600;700&family=Noto+Serif+Bengali:wght@300;400;500;600&family=Hind+Siliguri:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `:root{--font-display:'Fraunces';--font-body:'Manrope';--font-display-bn:'Noto Serif Bengali';--font-body-bn:'Hind Siliguri';}`,
          }}
        />
      </head>
      <body className="antialiased bg-background text-foreground min-h-screen">
        <Providers>{children}</Providers>
        <Toaster />
      </body>
    </html>
  );
}
