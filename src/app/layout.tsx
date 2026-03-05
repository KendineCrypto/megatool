import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MegaTool – MegaETH Explorer Suite",
  description: "Stats, wallet cards, speed comparisons and more for MegaETH",
  openGraph: {
    title: "MegaTool – MegaETH Explorer Suite",
    description: "Stats, wallet cards, speed comparisons and more for MegaETH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MegaTool – MegaETH Explorer Suite",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
