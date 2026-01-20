import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SolanaProvider } from "@/providers/SolanaProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YieldForge | Solana Passive Yield Aggregator",
  description: "Discover and optimize passive yields on Solana. Aggregate institutional-grade APYs from Kamino, Jito, and top Solana protocols in one dashboard.",
  keywords: ["Solana", "DeFi", "Yield Aggregator", "Passive Income", "Crypto", "Liquid Staking", "Lending"],
  authors: [{ name: "YieldForge Team" }],
  openGraph: {
    title: "YieldForge | Solana Passive Yield Aggregator",
    description: "The premier dashboard for Solana passive income. High-performance yield discovery simplified.",
    url: "https://yieldforge.solana", // Change this to actual URL post-launch
    siteName: "YieldForge",
    images: [
      {
        url: "/og-image.png", // Ensure this exists in public/
        width: 1200,
        height: 630,
        alt: "YieldForge Dashboard Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "YieldForge | Solana Passive Yield Aggregator",
    description: "Discover and optimize passive yields on Solana. High-performance yield discovery simplified.",
    images: ["/og-image.png"],
    creator: "@yieldforge",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}
      >
        <SolanaProvider>
          {children}
          <Analytics />
        </SolanaProvider>
      </body>
    </html>
  );
}
