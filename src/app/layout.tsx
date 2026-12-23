import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "@/app/globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://wey-libur.vercel.app";

export const viewport: Viewport = {
  themeColor: "#dc2626",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "wey-libur — Hari Libur Indonesia & Tanggal Merah",
    template: "%s | wey-libur",
  },
  description:
    "Daftar hari libur nasional dan cuti bersama Indonesia. Cek tanggal merah, hitung mundur libur berikutnya, per tahun.",
  keywords: [
    "hari libur",
    "tanggal merah",
    "libur nasional",
    "cuti bersama",
    "hari libur Indonesia",
    "kalender libur",
  ],
  authors: [{ name: "wey-libur" }],
  creator: "wey-libur",
  publisher: "wey-libur",
  applicationName: "wey-libur",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "wey-libur",
    title: "wey-libur — Hari Libur Indonesia & Tanggal Merah",
    description:
      "Daftar hari libur nasional dan cuti bersama Indonesia. Cek tanggal merah dan hitung mundur libur berikutnya.",
  },
  twitter: {
    card: "summary_large_image",
    title: "wey-libur — Hari Libur Indonesia & Tanggal Merah",
    description:
      "Daftar hari libur nasional dan cuti bersama Indonesia per tahun.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable}`} data-scroll-behavior="smooth">
      <head>
        {/* Structured Data: WebApplication & FAQ JSON-LD for rich snippets */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "wey-libur",
              url: siteUrl,
              description:
                "Daftar hari libur nasional dan cuti bersama Indonesia per tahun.",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "All",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
            }),
          }}
        />
      </head>
      <body className={`${plusJakartaSans.variable} ${playfair.variable} antialiased font-sans min-h-screen flex flex-col bg-background text-foreground`}>
        <NextTopLoader showSpinner={false} color="#dc2626" />
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  );
}
